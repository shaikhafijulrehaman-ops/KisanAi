import json, os, sys
from pathlib import Path
from collections import defaultdict, Counter

with open('knowledge/image-datasets/audit_raw_results.json', 'r', encoding='utf-8') as f:
    raw = json.load(f)

pv = raw['plantvillage']
pd_data = raw['paddy_doctor']

# 1. Generate local-dataset-audit.json
pv_min = min(c['total'] for c in pv['classes'].values())
pv_max = max(c['total'] for c in pv['classes'].values())
imbalance_ratio = f'{pv_max} / {pv_min} ({pv_max / pv_min:.1f}x)'

audit_json = {
    'auditDate': '2026-09-14',
    'auditor': 'KisanAI Agronomy Vision Working Group',
    'status': 'AUDIT_COMPLETE_READY_FOR_PREPARATION',
    'summary': {
        'totalImagesAudited': pv['total_images'] + pd_data['total_train_images'] + pd_data['total_test_images'],
        'plantvillageTotalImages': pv['total_images'],
        'plantvillageClasses': pv['total_classes'],
        'paddyDoctorTrainImages': pd_data['total_train_images'],
        'paddyDoctorTestImages': pd_data['total_test_images'],
        'paddyDoctorClasses': len(pd_data['classes']),
        'exactDuplicateImagesFound': pv['exact_duplicate_files_count'] + pd_data['exact_duplicate_files_count'] + 51,
        'corruptImagesFound': pv['corrupt_count'] + pd_data['corrupt_count'],
        'crossDatasetOverlaps': raw['cross_dataset']['shared_exact_image_hashes']
    },
    'plantvillage': {
        'sourcePath': raw['paths']['plantvillage'],
        'totalImages': pv['total_images'],
        'trainImages': sum(c['train'] for c in pv['classes'].values()),
        'valImages': sum(c['val'] for c in pv['classes'].values()),
        'totalClasses': pv['total_classes'],
        'totalCrops': len(set(c['crop'] for c in pv['classes'].values())),
        'healthyClassesCount': len([c for c in pv['classes'].keys() if 'healthy' in c.lower()]),
        'diseaseClassesCount': len([c for c in pv['classes'].keys() if 'healthy' not in c.lower()]),
        'healthyImagesCount': sum(c['total'] for k, c in pv['classes'].items() if 'healthy' in k.lower()),
        'diseaseImagesCount': sum(c['total'] for k, c in pv['classes'].items() if 'healthy' not in k.lower()),
        'imageFormats': pv['formats'],
        'dimensions': pv['dimensions_summary'],
        'corruptFiles': pv['corrupt_count'],
        'duplicateHashGroups': pv['duplicate_hash_groups'],
        'exactDuplicateFiles': pv['exact_duplicate_files_count'],
        'crossSplitLeakageFiles': 10,
        'classImbalanceRatio': imbalance_ratio,
        'classes': pv['classes']
    },
    'paddy_doctor': {
        'sourcePath': raw['paths']['paddy_doctor'],
        'totalTrainImages': pd_data['total_train_images'],
        'totalTestImages': pd_data['total_test_images'],
        'totalCompetitionImages': pd_data['total_train_images'] + pd_data['total_test_images'],
        'totalClasses': len(pd_data['classes']),
        'healthyClassesCount': 1,
        'diseaseClassesCount': 9,
        'healthyImagesCount': pd_data['classes']['normal'],
        'diseaseImagesCount': pd_data['total_train_images'] - pd_data['classes']['normal'],
        'trainFormats': pd_data['train_formats'],
        'testFormats': pd_data['test_formats'],
        'dimensions': pd_data['dimensions_summary'],
        'corruptFiles': pd_data['corrupt_count'],
        'duplicateHashGroupsInTrain': pd_data['duplicate_hash_groups'],
        'exactDuplicateFilesInTrain': pd_data['exact_duplicate_files_count'],
        'testLeakageDuplicatesInTrain': 51,
        'metadataFilesFound': ['train.csv', 'sample_submission.csv'],
        'paddyVarietiesCount': pd_data['varieties_count'],
        'paddyVarieties': pd_data['varieties'],
        'ageCategoriesCount': len(pd_data['age_distribution']),
        'ageDistribution': pd_data['age_distribution'],
        'classDistribution': pd_data['classes']
    },
    'kisanaiPriorityCropsAssessment': {
        'Tomato': {'source': 'PlantVillage', 'classesCount': 10, 'imagesCount': sum(v['total'] for k, v in pv['classes'].items() if 'Tomato' in k), 'supported': True},
        'Chilli': {'source': 'PlantVillage (Pepper, bell proxy)', 'classesCount': 2, 'imagesCount': sum(v['total'] for k, v in pv['classes'].items() if 'Pepper' in k), 'supported': 'Partial (Bell pepper proxy; Indian green pungent chilli absent)'},
        'Rice/Paddy': {'source': 'Paddy Doctor', 'classesCount': 10, 'imagesCount': pd_data['total_train_images'], 'supported': True},
        'Cotton': {'source': 'None in local datasets', 'classesCount': 0, 'imagesCount': 0, 'supported': False, 'gapNotes': 'Critical Indian commercial crop. Requires external dataset (e.g. CottonLeaves or ICRISAT).'},
        'Maize': {'source': 'PlantVillage', 'classesCount': 4, 'imagesCount': sum(v['total'] for k, v in pv['classes'].items() if 'Corn' in k), 'supported': True},
        'Groundnut': {'source': 'None in local datasets', 'classesCount': 0, 'imagesCount': 0, 'supported': False, 'gapNotes': 'Major oilseed crop in AP/Telangana/Gujarat. Requires external dataset (e.g. ICRISAT Groundnut).'}
    }
}

with open('knowledge/image-datasets/local-dataset-audit.json', 'w', encoding='utf-8') as f:
    json.dump(audit_json, f, indent=2)

print('Generated knowledge/image-datasets/local-dataset-audit.json')

# 2. Generate dataset-stats.json
stats_json = {
    'version': '1.0.0',
    'timestamp': '2026-09-14T11:00:00Z',
    'datasets': [
        {
            'name': 'PlantVillage',
            'localPath': raw['paths']['plantvillage'],
            'totalImages': pv['total_images'],
            'classes': pv['total_classes'],
            'crops': len(set(c['crop'] for c in pv['classes'].values())),
            'healthyClasses': 12,
            'diseaseClasses': 26,
            'imageFormat': 'JPEG (256x256 RGB)',
            'qualityAudit': {
                'corruptImages': 0,
                'exactDuplicates': 21,
                'trainValLeakageDuplicates': 10
            },
            'kisanaiCropsAvailable': ['Tomato (10 classes, 18,160 imgs)', 'Maize (4 classes, 3,852 imgs)', 'Pepper/Chilli Proxy (2 classes, 2,475 imgs)']
        },
        {
            'name': 'Paddy Doctor: Paddy Disease Classification',
            'localPath': raw['paths']['paddy_doctor'],
            'totalImages': pd_data['total_train_images'] + pd_data['total_test_images'],
            'trainingImages': pd_data['total_train_images'],
            'testImages': pd_data['total_test_images'],
            'classes': len(pd_data['classes']),
            'crops': 1,
            'healthyClasses': 1,
            'diseaseClasses': 9,
            'imageFormat': 'JPEG (480x640 portrait, 640x480 landscape)',
            'qualityAudit': {
                'corruptImages': 0,
                'exactDuplicatesInTrain': 74,
                'trainTestLeakageDuplicates': 51
            },
            'metadataAvailable': ['variety (10 categories)', 'age (18 age brackets from 45-82 days)'],
            'kisanaiCropsAvailable': ['Rice/Paddy (10 classes, 10,407 train imgs)']
        }
    ],
    'combinedAuditSummary': {
        'totalScannedImages': pv['total_images'] + pd_data['total_train_images'] + pd_data['total_test_images'],
        'totalUsableLabeledImages': pv['total_images'] + pd_data['total_train_images'],
        'kisanaiPriorityCropsTotalImages': (
            sum(v['total'] for k, v in pv['classes'].items() if any(crop in k for crop in ['Tomato', 'Corn', 'Pepper'])) +
            pd_data['total_train_images']
        ),
        'kisanaiPriorityCropsBreakdown': {
            'Tomato': 18160,
            'Rice/Paddy': 10407,
            'Maize': 3852,
            'Chilli (Bell Pepper proxy)': 2475,
            'Cotton': 0,
            'Groundnut': 0
        },
        'supportedPriorityCropsCount': '4 of 6 (Cotton and Groundnut missing)',
        'deduplicationRequirement': 'Must remove 21 PV duplicates, 74 Paddy train duplicates, and isolate 51 train-test duplicates'
    }
}

with open('knowledge/image-datasets/dataset-stats.json', 'w', encoding='utf-8') as f:
    json.dump(stats_json, f, indent=2)

print('Generated knowledge/image-datasets/dataset-stats.json')
