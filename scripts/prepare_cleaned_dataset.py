import os
import sys
import json
import csv
import random
import hashlib
from pathlib import Path
from collections import defaultdict, Counter

random.seed(42)

pv_dir = Path(r'C:\Users\shaik\Downloads\archive\PlantVillage')
paddy_dir = Path(r'C:\Users\shaik\Downloads\paddy-disease-classification')

with open('knowledge/image-datasets/class-mapping.json', 'r', encoding='utf-8') as f:
    mapping = json.load(f)

pv_map = mapping['completePlantVillageToNormalizedMapping']
paddy_map = mapping['completePaddyDoctorToNormalizedMapping']

print('Starting data cleaning and leakage-free partition...')

# 1. Process PlantVillage for verified local crops: Tomato, Maize, Bell Pepper (internal)
pv_records = []
pv_seen_hashes = set()
pv_duplicates_removed = 0
pv_crop_classes = {
    'Tomato': [k for k in pv_map.keys() if 'Tomato' in k],
    'Maize': [k for k in pv_map.keys() if 'Corn' in k],
    'Pepper (internal proxy)': [k for k in pv_map.keys() if 'Pepper' in k]
}

for split in ['train', 'val']:
    split_dir = pv_dir / split
    if not split_dir.exists():
        continue
    for cname in pv_map.keys():
        class_folder = split_dir / cname
        if not class_folder.exists():
            continue
        crop = 'Tomato' if 'Tomato' in cname else ('Maize' if 'Corn' in cname else 'Pepper')
        for f in class_folder.glob('*'):
            if not f.is_file():
                continue
            h = hashlib.md5(f.read_bytes()).hexdigest()
            if h in pv_seen_hashes:
                pv_duplicates_removed += 1
                continue
            pv_seen_hashes.add(h)
            pv_records.append({
                'id': f'pv_{f.stem}',
                'filepath': str(f.resolve()),
                'sourceDataset': 'PlantVillage',
                'originalClass': cname,
                'normalizedClass': pv_map[cname],
                'crop': crop,
                'variety': 'N/A',
                'age': 'N/A',
                'hash': h
            })

print(f'PlantVillage priority crop images cleaned: {len(pv_records)} (duplicates removed: {pv_duplicates_removed})')

# 2. Process Paddy Doctor
# Read metadata
metadata = {}
train_csv = paddy_dir / 'train.csv'
if train_csv.exists():
    with open(train_csv, 'r', encoding='utf-8') as f:
        reader = csv.DictReader(f)
        for row in reader:
            metadata[row['image_id']] = row

# Identify test overlapping hashes
test_hashes = set()
test_dir = paddy_dir / 'test_images'
if test_dir.exists():
    for f in test_dir.glob('*'):
        if f.is_file():
            test_hashes.add(hashlib.md5(f.read_bytes()).hexdigest())

paddy_records = []
paddy_seen_hashes = set()
paddy_duplicates_removed = 0
paddy_test_leaks_removed = 0

paddy_train_dir = paddy_dir / 'train_images'
for class_folder in paddy_train_dir.iterdir():
    if not class_folder.is_dir() or class_folder.name not in paddy_map:
        continue
    cname = class_folder.name
    for f in class_folder.glob('*'):
        if not f.is_file():
            continue
        h = hashlib.md5(f.read_bytes()).hexdigest()
        if h in test_hashes:
            paddy_test_leaks_removed += 1
            continue
        if h in paddy_seen_hashes:
            paddy_duplicates_removed += 1
            continue
        paddy_seen_hashes.add(h)
        meta = metadata.get(f.name, {})
        paddy_records.append({
            'id': f'pd_{f.stem}',
            'filepath': str(f.resolve()),
            'sourceDataset': 'Paddy Doctor',
            'originalClass': cname,
            'normalizedClass': paddy_map[cname],
            'crop': 'Rice/Paddy',
            'variety': meta.get('variety', 'unknown'),
            'age': meta.get('age', 'unknown'),
            'hash': h
        })

print(f'Paddy Doctor training images cleaned: {len(paddy_records)}')
print(f'  - Intra-train duplicates removed: {paddy_duplicates_removed}')
print(f'  - Test-set overlapping leaks removed: {paddy_test_leaks_removed}')

# 3. Stratified 70/15/15 Split Assignment
# PlantVillage: Stratified by normalizedClass
pv_by_class = defaultdict(list)
for r in pv_records:
    pv_by_class[r['normalizedClass']].append(r)

for c, items in pv_by_class.items():
    random.shuffle(items)
    n = len(items)
    n_train = int(0.70 * n)
    n_val = int(0.15 * n)
    for i, item in enumerate(items):
        if i < n_train:
            item['split'] = 'TRAIN'
        elif i < n_train + n_val:
            item['split'] = 'VAL'
        else:
            item['split'] = 'TEST'

# Paddy Doctor: Stratified by (label + variety + age_group)
paddy_by_strata = defaultdict(list)
for r in paddy_records:
    age_str = r['age']
    age_grp = 'tillering' if age_str in ['45','47','50','55'] else ('heading' if age_str in ['57','60','62','65','66','67','68','70'] else 'ripening')
    var_grp = 'ADT45' if r['variety'] == 'ADT45' else 'other'
    strata_key = f"{r['normalizedClass']}_{var_grp}_{age_grp}"
    paddy_by_strata[strata_key].append(r)

for sk, items in paddy_by_strata.items():
    random.shuffle(items)
    n = len(items)
    n_train = max(1, int(round(0.70 * n))) if n >= 3 else n
    n_val = max(1, int(round(0.15 * n))) if n >= 3 else 0
    for i, item in enumerate(items):
        if i < n_train:
            item['split'] = 'TRAIN'
        elif i < n_train + n_val:
            item['split'] = 'VAL'
        else:
            item['split'] = 'TEST'

# Merge all cleaned records
all_clean_records = pv_records + paddy_records

# Summary counts
split_counts = Counter(r['split'] for r in all_clean_records)
crop_split_counts = defaultdict(lambda: Counter())
for r in all_clean_records:
    crop_split_counts[r['crop']][r['split']] += 1

print('\nClean Split Summary:')
for crop, sc in crop_split_counts.items():
    print(f"{crop}: Train={sc['TRAIN']}, Val={sc['VAL']}, Test={sc['TEST']} (Total={sum(sc.values())})")

print(f"\nTotal Cleaned Images: {len(all_clean_records):,}")
print(f"  - TRAIN: {split_counts['TRAIN']:,} ({split_counts['TRAIN']/len(all_clean_records)*100:.1f}%)")
print(f"  - VAL:   {split_counts['VAL']:,} ({split_counts['VAL']/len(all_clean_records)*100:.1f}%)")
print(f"  - TEST:  {split_counts['TEST']:,} ({split_counts['TEST']/len(all_clean_records)*100:.1f}%)")

# Save master manifests
os.makedirs('knowledge/image-datasets/manifests', exist_ok=True)
manifest_json_path = 'knowledge/image-datasets/manifests/clean_manifest.json'
with open(manifest_json_path, 'w', encoding='utf-8') as f:
    json.dump(all_clean_records, f, indent=2)

manifest_csv_path = 'knowledge/image-datasets/manifests/clean_manifest.csv'
with open(manifest_csv_path, 'w', encoding='utf-8', newline='') as f:
    writer = csv.DictWriter(f, fieldnames=['id', 'filepath', 'sourceDataset', 'crop', 'originalClass', 'normalizedClass', 'variety', 'age', 'split', 'hash'])
    writer.writeheader()
    writer.writerows(all_clean_records)

# Stats file
cleaned_stats = {
    'totalCleanImages': len(all_clean_records),
    'pvDuplicatesRemoved': pv_duplicates_removed,
    'paddyDuplicatesRemoved': paddy_duplicates_removed,
    'paddyTestLeaksRemoved': paddy_test_leaks_removed,
    'overallSplits': dict(split_counts),
    'cropSplits': {k: dict(v) for k, v in crop_split_counts.items()},
    'classCounts': dict(Counter(r['normalizedClass'] for r in all_clean_records))
}

with open('knowledge/image-datasets/manifests/cleaned_dataset_stats.json', 'w', encoding='utf-8') as f:
    json.dump(cleaned_stats, f, indent=2)

print(f'\nManifests saved to: {manifest_json_path} and {manifest_csv_path}')

