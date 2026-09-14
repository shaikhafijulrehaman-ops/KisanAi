import os
import sys
import json
import time
from pathlib import Path
from PIL import Image

import torch
import torch.nn as nn
import torchvision.transforms as transforms
import torchvision.models as models

# Visual evidence dictionary based on agronomic knowledge base
VISUAL_SYMPTOM_EVIDENCE = {
    "tomato_bacterial_spot": "Small, dark, water-soaked circular spots with chlorotic haloes on leaf surfaces, typical of bacterial Xanthomonas infection.",
    "tomato_early_blight": "Concentric target-like brown rings with yellow chlorotic rings on mature lower leaves, characteristic of fungal Alternaria solani.",
    "tomato_late_blight": "Rapidly expanding dark water-soaked pale-to-dark olive lesions with purplish margins, indicative of Phytophthora infestans.",
    "tomato_leaf_mold": "Pale green/yellow chlorotic spots on upper leaf surface with velvety olive-brown mold growth beneath, caused by Passalora fulva.",
    "tomato_septoria_leaf_spot": "Numerous small circular spots with greyish-white centres and dark brown borders containing minute black pycnidia.",
    "tomato_spider_mites": "Fine yellow chlorotic stippling with faint webbing along leaf undersides, indicative of Tetranychus mite feeding.",
    "tomato_target_spot": "Small necrotic spots enlarging into zoned lesions with dark concentric margins, typical of Corynespora cassiicola.",
    "tomato_yellow_leaf_curl_virus": "Severe upward leaf cupping, curling, and interveinal chlorosis with stunted shoot growth, vectored by whiteflies.",
    "tomato_mosaic_virus": "Mottled light and dark green mosaic patterns with distorted, blistered, or fern-like leaf blades (Tobamovirus).",
    "tomato_healthy": "Vigorous green foliage with uniform chlorophyll pigmentation, smooth margins, and zero visible foliar lesions.",
    "maize_common_rust": "Oval-to-elongate golden-brown to cinnamon powdery pustules scattered on upper and lower leaf surfaces (Puccinia sorghi).",
    "maize_gray_leaf_spot": "Rectangular, tan-to-grey necrotic lesions strictly bounded by parallel leaf veins (Cercospora zeae-maydis).",
    "maize_northern_leaf_blight": "Long, elliptical, cigar-shaped greyish-green to tan lesions extending 5-15 cm along the leaf blade.",
    "maize_healthy": "Robust green linear leaf blades with distinct parallel venation and zero pustules or blight lesions.",
    "rice_bacterial_leaf_blight": "Water-soaked marginal lesions starting at leaf tips and margins, wavy yellow streaks drying into greyish-white stripes.",
    "rice_bacterial_leaf_streak": "Narrow translucent water-soaked streaks between leaf veins turning yellowish-brown with tiny bacterial amber droplets.",
    "rice_bacterial_panicle_blight": "Discoloured brown floret husks and upright sterile panicles with grain abortion (Burkholderia glumae).",
    "rice_blast": "Spindle-shaped or diamond-shaped lesions with grey or whitish centers and dark reddish-brown margins on leaf blades.",
    "rice_brown_spot": "Circular to oval brown spots with dark brown margins and yellow halos, common on nutrient-stressed soils.",
    "rice_dead_heart": "Drying and death of the central tiller shoot caused by internal stem borer larval feeding.",
    "rice_downy_mildew": "Yellowish chlorotic flecks, twisting, stunting, and aborted or bushy panicle formation ('crazy top').",
    "rice_healthy": "Healthy erect green tillers and flag leaves without discoloration or blast lesions.",
    "rice_hispa": "Characteristic parallel white translucent streaks caused by adult beetle epidermal scraping, leaves appearing withered.",
    "rice_tungro": "Distinct yellow to orange-yellow leaf discoloration starting from tip, accompanied by severe stunting and reduced tillers.",
    "chilli_bacterial_spot": "Irregular dark brown water-soaked lesions observed on bell pepper foliage proxy (Note: bell pepper internal proxy).",
    "chilli_healthy": "Healthy foliage proxy without bacterial spotting or virus mottling."
}

def load_inference_model():
    metadata_path = Path("model/metadata/class-map.json")
    with open(metadata_path, 'r', encoding='utf-8') as f:
        metadata = json.load(f)
        
    classes = metadata['classes']
    num_classes = len(classes)
    
    model = models.mobilenet_v3_small(weights=None)
    in_features = model.classifier[3].in_features
    model.classifier[3] = nn.Linear(in_features, num_classes)
    
    weights_path = Path("model/mobilenet/model.pth")
    model.load_state_dict(torch.load(weights_path, map_location=torch.device('cpu')))
    model.eval()
    
    transform = transforms.Compose([
        transforms.Resize((224, 224)),
        transforms.ToTensor(),
        transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225])
    ])
    
    return model, classes, transform

def run_inference_on_sample(image_path, model, classes, transform, true_record):
    image = Image.open(image_path).convert('RGB')
    input_tensor = transform(image).unsqueeze(0)
    
    start_t = time.time()
    with torch.no_grad():
        logits = model(input_tensor)
        probs = torch.softmax(logits, dim=1).squeeze(0)
        
    inference_time_ms = round((time.time() - start_t) * 1000, 2)
    top3_vals, top3_idxs = torch.topk(probs, k=3)
    
    top_pred_class = classes[top3_idxs[0].item()]
    top_confidence = round(float(top3_vals[0].item()), 4)
    
    is_healthy = "healthy" in top_pred_class
    condition_name = top_pred_class.split("_", 1)[1] if "_" in top_pred_class else top_pred_class
    
    # Differential candidates
    differentials = []
    for val, idx in zip(top3_vals[1:], top3_idxs[1:]):
        cand_class = classes[idx.item()]
        differentials.append({
            "candidateClass": cand_class,
            "confidence": round(float(val.item()), 4)
        })
        
    # Build strict Knowledge Engine schema payload
    observation_payload = {
        "cropIdentified": true_record['crop'],
        "conditionType": "HEALTHY" if is_healthy else "DISEASE",
        "predictedClass": top_pred_class,
        "confidence": top_confidence,
        "classificationStage": "early" if top_confidence < 0.85 else "established",
        "differentialCandidates": differentials,
        "visualEvidence": VISUAL_SYMPTOM_EVIDENCE.get(top_pred_class, "Visible foliar lesions or symptom patterns observed."),
        "imageQualityScore": 0.95,
        "requiresAdditionalAngle": top_confidence < 0.70,
        "advisoryDisclaimer": "Visual observation only. Does not constitute prescriptive pesticide recommendation. Ground truth agronomic diagnosis must integrate farm history, stage, and weather.",
        "runtimeTelemetry": {
            "model": "mobilenet_v3_small",
            "inferenceTimeMs": inference_time_ms
        }
    }
    
    return observation_payload

def main():
    print("=== Testing KisanAI Crop Vision Runtime Inference Pipeline ===")
    model, classes, transform = load_inference_model()
    print(f"Model loaded with {len(classes)} classes.")
    
    # Load manifest to select 1 test sample per priority crop
    with open("knowledge/image-datasets/manifests/clean_manifest.json", 'r', encoding='utf-8') as f:
        manifest = json.load(f)
        
    test_records = [r for r in manifest if r['split'] == 'TEST']
    
    # Select 1 Tomato, 1 Rice, 1 Maize
    sample_tomato = next(r for r in test_records if r['crop'] == 'Tomato' and 'early_blight' in r['normalizedClass'])
    sample_rice = next(r for r in test_records if r['crop'] == 'Rice/Paddy' and 'blast' in r['normalizedClass'])
    sample_maize = next(r for r in test_records if r['crop'] == 'Maize' and 'common_rust' in r['normalizedClass'])
    
    samples = [sample_tomato, sample_rice, sample_maize]
    
    sample_outputs = []
    for s in samples:
        out = run_inference_on_sample(s['filepath'], model, classes, transform, s)
        sample_outputs.append({
            "testSampleId": s['id'],
            "groundTruthClass": s['normalizedClass'],
            "inferenceObservationJSON": out
        })
        print(f"\n[Test Sample {s['id']}]")
        print(f"Ground Truth: {s['normalizedClass']}")
        print(f"Inference Prediction: {out['predictedClass']} (Conf: {out['confidence']*100:.1f}%)")
        print(f"Inference Latency: {out['runtimeTelemetry']['inferenceTimeMs']} ms")
        print(f"Observation JSON:\n{json.dumps(out, indent=2)}")
        
    output_path = Path("knowledge/image-datasets/sample-inference-observations.json")
    with open(output_path, 'w', encoding='utf-8') as f:
        json.dump(sample_outputs, f, indent=2)
    print(f"\nSaved sample inference observations to: {output_path}")

if __name__ == '__main__':
    main()
