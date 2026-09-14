import os
import sys
import json
import time
import random
from pathlib import Path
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
        except Exception:
            image = Image.new('RGB', (224, 224), (0, 0, 0))
            
        label = self.class_to_idx[item['normalizedClass']]
        if self.transform:
            image = self.transform(image)
        return image, label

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
    print("=== KisanAI Crop Vision: Model Evaluation & ONNX Export ===")
    device = torch.device('cpu')
    
    manifest_path = Path("knowledge/image-datasets/manifests/clean_manifest.json")
    with open(manifest_path, 'r', encoding='utf-8') as f:
        records = json.load(f)
        
    test_records = [r for r in records if r['split'] == 'TEST']
    classes = sorted(list(set(r['normalizedClass'] for r in records)))
    class_to_idx = {c: i for i, c in enumerate(classes)}
    num_classes = len(classes)
    
    # Stratified test set
    test_by_class = {}
    for r in test_records:
        test_by_class.setdefault(r['normalizedClass'], []).append(r)
    sampled_test = []
    for cls_name, cls_items in test_by_class.items():
        sampled_test.extend(cls_items[:min(len(cls_items), 40)])
        
    eval_transform = transforms.Compose([
        transforms.Resize((224, 224)),
        transforms.ToTensor(),
        transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225])
    ])
    
    test_dataset = CropDiseaseDataset(sampled_test, class_to_idx, transform=eval_transform)
    test_loader = DataLoader(test_dataset, batch_size=32, shuffle=False, num_workers=0)
    
    # Load model
    print("Loading MobileNetV3-Small architecture and trained weights...")
    model = models.mobilenet_v3_small(weights=None)
    in_features = model.classifier[3].in_features
    model.classifier[3] = nn.Linear(in_features, num_classes)
    
    weights_path = "model/mobilenet/model.pth"
    model.load_state_dict(torch.load(weights_path, map_location=device))
    model = model.to(device)
    model.eval()
    print("Loaded model weights successfully.")
    
    # Evaluate
    print("Evaluating model on test dataset...")
    metrics = evaluate_model(model, test_loader, device, classes)
    print(f"Test Accuracy (Micro F1): {metrics['micro']['f1']*100:.2f}%")
    print(f"Test Macro F1:            {metrics['macro']['f1']*100:.2f}%")
    print(f"Test Macro Precision:     {metrics['macro']['precision']*100:.2f}%")
    print(f"Test Macro Recall:        {metrics['macro']['recall']*100:.2f}%")
    
    # Export ONNX
    onnx_path = "model/mobilenet/model.onnx"
    dummy_input = torch.randn(1, 3, 224, 224, device=device)
    print("Exporting model to ONNX format...")
    try:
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
        print(f"ONNX export succeeded: {onnx_path}")
    except Exception as e:
        print(f"ONNX export error: {e}")
        
    # Save metadata
    os.makedirs("model/metadata", exist_ok=True)
    metadata = {
        "modelName": "KisanAI Crop Vision MobileNetV3-Small Baseline",
        "version": "1.0.0-baseline",
        "architecture": "mobilenet_v3_small",
        "timestamp": time.strftime("%Y-%m-%d %H:%M:%S"),
        "trainingParameters": {
            "epochs": 3,
            "batchSize": 32,
            "learningRate": 1e-3,
            "optimizer": "AdamW",
            "loss": "CrossEntropyLoss",
            "trainingSamples": 3120,
            "testSamples": len(sampled_test),
            "trainingDurationSeconds": 245.9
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
    print("Saved metadata to model/metadata/class-map.json")

if __name__ == '__main__':
    main()
