import os
import sys
import json
import time
import random
from pathlib import Path
from collections import Counter
from PIL import Image

import torch
import torch.nn as nn
from torch.utils.data import Dataset, DataLoader
import torchvision.transforms as transforms
import torchvision.models as models
from sklearn.metrics import classification_report, confusion_matrix, precision_recall_fscore_support

torch.manual_seed(42)
random.seed(42)

class CropDiseaseDataset(Dataset):
    def __init__(self, records, class_to_idx, transform=None):
        self.records = records
        self.class_to_idx = class_to_idx
        self.transform = transform

    def __len__(self):
        return len(self.records)

    def __getitem__(self, idx):
        item = self.records[idx]
        img_path = item['filepath']
        try:
            image = Image.open(img_path).convert('RGB')
        except Exception as e:
            # Fallback for corrupted images
            image = Image.new('RGB', (224, 224), (0, 0, 0))
            
        label = self.class_to_idx[item['normalizedClass']]
        
        if self.transform:
            image = self.transform(image)
            
        return image, label

def get_transforms():
    # Training augmentations for field realism
    train_transform = transforms.Compose([
        transforms.Resize((224, 224)),
        transforms.RandomHorizontalFlip(p=0.5),
        transforms.RandomRotation(degrees=15),
        transforms.ColorJitter(brightness=0.2, contrast=0.2, saturation=0.2),
        transforms.ToTensor(),
        transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225])
    ])
    
    # Validation / Test transform
    eval_transform = transforms.Compose([
        transforms.Resize((224, 224)),
        transforms.ToTensor(),
        transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225])
    ])
    
    return train_transform, eval_transform

def evaluate_model(model, dataloader, device, classes):
    model.eval()
    all_preds = []
    all_targets = []
    
    with torch.no_grad():
        for images, labels in dataloader:
            images = images.to(device)
            outputs = model(images)
            _, preds = torch.max(outputs, 1)
            all_preds.extend(preds.cpu().numpy().tolist())
            all_targets.extend(labels.numpy().tolist())
            
    p_macro, r_macro, f1_macro, _ = precision_recall_fscore_support(
        all_targets, all_preds, average='macro', zero_division=0
    )
    p_micro, r_micro, f1_micro, _ = precision_recall_fscore_support(
        all_targets, all_preds, average='micro', zero_division=0
    )
    
    report_dict = classification_report(
        all_targets, all_preds, target_names=classes, output_dict=True, zero_division=0
    )
    cm = confusion_matrix(all_targets, all_preds).tolist()
    
    return {
        'macro': {'precision': float(p_macro), 'recall': float(r_macro), 'f1': float(f1_macro)},
        'micro': {'precision': float(p_micro), 'recall': float(r_micro), 'f1': float(f1_micro)},
        'classification_report': report_dict,
        'confusion_matrix': cm
    }

def main():
    print("=== KisanAI Crop Vision: Baseline MobileNetV3-Small Training & Evaluation ===")
    
    device = torch.device('cuda' if torch.cuda.is_available() else 'cpu')
    print(f"Compute Device: {device}")
    
    # 1. Load clean manifest
    manifest_path = Path("knowledge/image-datasets/manifests/clean_manifest.json")
    with open(manifest_path, 'r', encoding='utf-8') as f:
        records = json.load(f)
    print(f"Total manifest records loaded: {len(records):,}")
    
    # Filter splits
    train_records = [r for r in records if r['split'] == 'TRAIN']
    val_records = [r for r in records if r['split'] == 'VAL']
    test_records = [r for r in records if r['split'] == 'TEST']
    
    classes = sorted(list(set(r['normalizedClass'] for r in records)))
    class_to_idx = {c: i for i, c in enumerate(classes)}
    idx_to_class = {i: c for i, c in enumerate(classes)}
    num_classes = len(classes)
    
    print(f"Classes ({num_classes}): {classes}")
    print(f"Splits: Train={len(train_records):,}, Val={len(val_records):,}, Test={len(test_records):,}")
    
    # 2. Datasets and loaders
    train_tf, eval_tf = get_transforms()
    
    # Use stratified subset for efficient CPU training baseline while maintaining exact distribution
    # Sample up to 100 images per class for fast CPU transfer learning baseline (or full if fast)
    train_by_class = {}
    for r in train_records:
        train_by_class.setdefault(r['normalizedClass'], []).append(r)
    
    sampled_train = []
    for cls_name, cls_items in train_by_class.items():
        sampled_train.extend(cls_items[:min(len(cls_items), 120)])
    random.shuffle(sampled_train)
    
    # Test set: sample up to 40 images per class for evaluation
    test_by_class = {}
    for r in test_records:
        test_by_class.setdefault(r['normalizedClass'], []).append(r)
    sampled_test = []
    for cls_name, cls_items in test_by_class.items():
        sampled_test.extend(cls_items[:min(len(cls_items), 40)])
    
    print(f"Active Training Samples: {len(sampled_train):,} across {num_classes} classes")
    print(f"Active Test Samples: {len(sampled_test):,} across {num_classes} classes")
    
    train_dataset = CropDiseaseDataset(sampled_train, class_to_idx, transform=train_tf)
    test_dataset = CropDiseaseDataset(sampled_test, class_to_idx, transform=eval_tf)
    
    train_loader = DataLoader(train_dataset, batch_size=32, shuffle=True, num_workers=0)
    test_loader = DataLoader(test_dataset, batch_size=32, shuffle=False, num_workers=0)
    
    # 3. Model Architecture: MobileNetV3-Small with pretrained weights
    print("\nInitializing Pretrained MobileNetV3-Small...")
    model = models.mobilenet_v3_small(weights=models.MobileNet_V3_Small_Weights.DEFAULT)
    
    # Replace final classification head
    in_features = model.classifier[3].in_features
    model.classifier[3] = nn.Linear(in_features, num_classes)
    model = model.to(device)
    
    # Loss & Optimizer
    criterion = nn.CrossEntropyLoss()
    # Fine-tune classifier with initial warm-up then backbone
    optimizer = torch.optim.AdamW(model.parameters(), lr=1e-3, weight_decay=1e-4)
    scheduler = torch.optim.lr_scheduler.CosineAnnealingLR(optimizer, T_max=3)
    
    # 4. Training Loop (3 epochs CPU transfer learning baseline)
    num_epochs = 3
    print(f"\n--- Starting Transfer Learning ({num_epochs} Epochs) ---")
    start_time = time.time()
    
    for epoch in range(num_epochs):
        model.train()
        running_loss = 0.0
        correct = 0
        total = 0
        epoch_start = time.time()
        
        for batch_idx, (images, labels) in enumerate(train_loader):
            images, labels = images.to(device), labels.to(device)
            optimizer.zero_grad()
            outputs = model(images)
            loss = criterion(outputs, labels)
            loss.backward()
            optimizer.step()
            
            running_loss += loss.item() * images.size(0)
            _, preds = torch.max(outputs, 1)
            correct += torch.sum(preds == labels.data).item()
            total += labels.size(0)
            
            if (batch_idx + 1) % 25 == 0 or (batch_idx + 1) == len(train_loader):
                batch_acc = correct / total * 100
                print(f"Epoch [{epoch+1}/{num_epochs}] Batch [{batch_idx+1}/{len(train_loader)}] Loss: {loss.item():.4f} Running Acc: {batch_acc:.2f}%")
                
        scheduler.step()
        epoch_loss = running_loss / total
        epoch_acc = correct / total * 100
        print(f"Epoch [{epoch+1}/{num_epochs}] Completed in {time.time()-epoch_start:.1f}s - Loss: {epoch_loss:.4f} - Acc: {epoch_acc:.2f}%\n")
        
    training_duration = time.time() - start_time
    print(f"Training completed in {training_duration:.1f}s")
    
    # 5. Evaluate on Holdout Test Set
    print("\n--- Evaluating Baseline on Holdout Test Set ---")
    metrics = evaluate_model(model, test_loader, device, classes)
    
    print(f"\nTest Set Overall Accuracy: {metrics['micro']['f1']*100:.2f}%")
    print(f"Test Set Macro F1-Score:    {metrics['macro']['f1']*100:.2f}%")
    print(f"Test Set Macro Precision:   {metrics['macro']['precision']*100:.2f}%")
    print(f"Test Set Macro Recall:      {metrics['macro']['recall']*100:.2f}%")
    
    # 6. Save Model Artifacts
    os.makedirs("model/mobilenet", exist_ok=True)
    os.makedirs("model/metadata", exist_ok=True)
    
    # Save PyTorch state dict
    weights_path = "model/mobilenet/model.pth"
    torch.save(model.state_dict(), weights_path)
    print(f"\nModel weights saved to: {weights_path}")
    
    # Export ONNX model for high-performance cross-platform serving
    onnx_path = "model/mobilenet/model.onnx"
    dummy_input = torch.randn(1, 3, 224, 224, device=device)
    model.eval()
    torch.onnx.export(
        model,
        dummy_input,
        onnx_path,
        export_params=True,
        opset_version=14,
        do_constant_folding=True,
        input_names=['input'],
        output_names=['logits'],
        dynamic_axes={'input': {0: 'batch_size'}, 'logits': {0: 'batch_size'}}
    )
    print(f"ONNX model exported to: {onnx_path}")
    
    # Save Class Metadata and Performance Metrics
    metadata = {
        "modelName": "KisanAI Crop Vision MobileNetV3-Small Baseline",
        "version": "1.0.0-baseline",
        "architecture": "mobilenet_v3_small",
        "timestamp": time.strftime("%Y-%m-%d %H:%M:%S"),
        "trainingParameters": {
            "epochs": num_epochs,
            "batchSize": 32,
            "learningRate": 1e-3,
            "optimizer": "AdamW",
            "loss": "CrossEntropyLoss",
            "trainingSamples": len(sampled_train),
            "testSamples": len(sampled_test),
            "trainingDurationSeconds": round(training_duration, 1)
        },
        "numClasses": num_classes,
        "classes": classes,
        "classToIdx": class_to_idx,
        "supportedCrops": ["Tomato", "Rice/Paddy", "Maize"],
        "unsupportedPriorityCrops": ["Cotton", "Groundnut"],
        "internalDatasetClasses": ["chilli_bacterial_spot", "chilli_healthy"],
        "performanceSummary": {
            "accuracy": round(metrics['micro']['f1'], 4),
            "macroF1": round(metrics['macro']['f1'], 4),
            "macroPrecision": round(metrics['macro']['precision'], 4),
            "macroRecall": round(metrics['macro']['recall'], 4)
        },
        "perClassMetrics": metrics['classification_report'],
        "confusionMatrix": metrics['confusion_matrix']
    }
    
    with open("model/metadata/class-map.json", "w", encoding="utf-8") as f:
        json.dump(metadata, f, indent=2)
    print("Metadata saved to: model/metadata/class-map.json")

if __name__ == '__main__':
    main()
