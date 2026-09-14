import os
import sys
import json
import csv
import hashlib
import struct
from collections import defaultdict, Counter
from pathlib import Path

def get_image_size(filepath):
    try:
        with open(filepath, 'rb') as f:
            data = f.read(30)
            if len(data) < 10:
                return None, 'corrupt_too_small'
            # PNG
            if data[:8] == b'\x89PNG\r\n\x1a\n':
                w, h = struct.unpack('>II', data[16:24])
                return (w, h), 'PNG'
            # JPEG
            if data[:2] == b'\xff\xd8':
                f.seek(2)
                b = f.read(1)
                while b:
                    while b != b'\xff':
                        b = f.read(1)
                        if not b:
                            break
                    while b == b'\xff':
                        b = f.read(1)
                    if not b:
                        break
                    marker = b[0]
                    if 0xc0 <= marker <= 0xcf and marker not in (0xc4, 0xc8, 0xcc):
                        f.read(3) # len + precision
                        h, w = struct.unpack('>HH', f.read(4))
                        return (w, h), 'JPEG'
                    else:
                        length_bytes = f.read(2)
                        if len(length_bytes) < 2:
                            break
                        length = struct.unpack('>H', length_bytes)[0]
                        f.seek(length - 2, 1)
                    b = f.read(1)
                return None, 'JPEG_unknown_sof'
            return None, 'unknown_format'
    except Exception as e:
        return None, f'error_{str(e)}'

def md5_file(filepath):
    h = hashlib.md5()
    try:
        with open(filepath, 'rb') as f:
            while chunk := f.read(65536):
                h.update(chunk)
        return h.hexdigest()
    except Exception:
        return None

pv_dir = Path(r'C:\Users\shaik\Downloads\archive\PlantVillage')
paddy_dir = Path(r'C:\Users\shaik\Downloads\paddy-disease-classification')

print(f'Checking PlantVillage at: {pv_dir}')
print(f'Checking Paddy Doctor at: {paddy_dir}')

# --- PlantVillage Audit ---
pv_classes = defaultdict(lambda: {'train': 0, 'val': 0, 'total': 0, 'crops': set()})
pv_file_records = []
pv_duplicates = defaultdict(list)
pv_formats = Counter()
pv_dimensions = Counter()
pv_corrupt = []

for split in ['train', 'val']:
    split_dir = pv_dir / split
    if not split_dir.exists():
        continue
    for class_folder in split_dir.iterdir():
        if not class_folder.is_dir():
            continue
        cname = class_folder.name
        crop = cname.split('___')[0]
        files = list(class_folder.glob('*'))
        count = len(files)
        pv_classes[cname][split] += count
        pv_classes[cname]['total'] += count
        pv_classes[cname]['crop'] = crop
        
        for f in files:
            if not f.is_file():
                continue
            ext = f.suffix.lower()
            pv_formats[ext] += 1
            fhash = md5_file(f)
            dims, fmt = get_image_size(f)
            if dims is None:
                pv_corrupt.append({'path': str(f), 'reason': fmt})
            else:
                pv_dimensions[dims] += 1
            
            pv_file_records.append({
                'filename': f.name,
                'path': str(f),
                'split': split,
                'class': cname,
                'crop': crop,
                'hash': fhash,
                'dims': dims,
                'fmt': fmt
            })
            if fhash:
                pv_duplicates[fhash].append({'file': f.name, 'split': split, 'class': cname})

print(f'PlantVillage scanned: {len(pv_file_records)} images')

# --- Paddy Doctor Audit ---
paddy_train_dir = paddy_dir / 'train_images'
paddy_test_dir = paddy_dir / 'test_images'
paddy_train_classes = Counter()
paddy_train_files = []
paddy_train_duplicates = defaultdict(list)
paddy_train_dimensions = Counter()
paddy_train_formats = Counter()
paddy_corrupt = []

if paddy_train_dir.exists():
    for class_folder in paddy_train_dir.iterdir():
        if not class_folder.is_dir():
            continue
        cname = class_folder.name
        files = list(class_folder.glob('*'))
        paddy_train_classes[cname] = len(files)
        for f in files:
            if not f.is_file():
                continue
            ext = f.suffix.lower()
            paddy_train_formats[ext] += 1
            fhash = md5_file(f)
            dims, fmt = get_image_size(f)
            if dims is None:
                paddy_corrupt.append({'path': str(f), 'reason': fmt})
            else:
                paddy_train_dimensions[dims] += 1
            paddy_train_files.append({
                'filename': f.name,
                'path': str(f),
                'class': cname,
                'hash': fhash,
                'dims': dims,
                'fmt': fmt
            })
            if fhash:
                paddy_train_duplicates[fhash].append({'file': f.name, 'class': cname})

paddy_test_files = list(paddy_test_dir.glob('*')) if paddy_test_dir.exists() else []
paddy_test_formats = Counter([f.suffix.lower() for f in paddy_test_files])

# Metadata CSVs
paddy_csv_data = []
train_csv = paddy_dir / 'train.csv'
varieties = Counter()
ages = Counter()
csv_labels = Counter()
if train_csv.exists():
    with open(train_csv, 'r', encoding='utf-8') as f:
        reader = csv.DictReader(f)
        for row in reader:
            paddy_csv_data.append(row)
            varieties[row.get('variety', 'unknown')] += 1
            ages[row.get('age', 'unknown')] += 1
            csv_labels[row.get('label', 'unknown')] += 1

# Cross dataset hash check (does Paddy Doctor share any identical images with PlantVillage?)
pv_hashes = {r['hash']: r for r in pv_file_records if r['hash']}
cross_duplicates = []
for p in paddy_train_files:
    if p['hash'] in pv_hashes:
        cross_duplicates.append({'paddy_file': p['filename'], 'paddy_class': p['class'], 'pv_file': pv_hashes[p['hash']]['filename'], 'pv_class': pv_hashes[p['hash']]['class']})

out_data = {
    'paths': {
        'plantvillage': str(pv_dir),
        'paddy_doctor': str(paddy_dir)
    },
    'plantvillage': {
        'total_images': len(pv_file_records),
        'total_classes': len(pv_classes),
        'formats': dict(pv_formats),
        'dimensions_summary': {str(k): v for k, v in pv_dimensions.most_common(10)},
        'classes': {
            k: {
                'crop': v['crop'],
                'train': v['train'],
                'val': v['val'],
                'total': v['total']
            } for k, v in sorted(pv_classes.items())
        },
        'corrupt_count': len(pv_corrupt),
        'corrupt_samples': pv_corrupt[:5],
        'duplicate_hash_groups': len([v for v in pv_duplicates.values() if len(v) > 1]),
        'exact_duplicate_files_count': sum(len(v) - 1 for v in pv_duplicates.values() if len(v) > 1)
    },
    'paddy_doctor': {
        'total_train_images': len(paddy_train_files),
        'total_test_images': len(paddy_test_files),
        'test_formats': dict(paddy_test_formats),
        'train_formats': dict(paddy_train_formats),
        'dimensions_summary': {str(k): v for k, v in paddy_train_dimensions.most_common(10)},
        'classes': dict(paddy_train_classes),
        'corrupt_count': len(paddy_corrupt),
        'corrupt_samples': paddy_corrupt[:5],
        'duplicate_hash_groups': len([v for v in paddy_train_duplicates.values() if len(v) > 1]),
        'exact_duplicate_files_count': sum(len(v) - 1 for v in paddy_train_duplicates.values() if len(v) > 1),
        'metadata_csv_rows': len(paddy_csv_data),
        'varieties_count': len(varieties),
        'varieties': dict(varieties),
        'age_distribution': dict(sorted(ages.items(), key=lambda x: int(x[0]) if x[0].isdigit() else 999))
    },
    'cross_dataset': {
        'shared_exact_image_hashes': len(cross_duplicates),
        'cross_duplicates': cross_duplicates
    }
}

with open('knowledge/image-datasets/audit_raw_results.json', 'w', encoding='utf-8') as f:
    json.dump(out_data, f, indent=2)

print('Audit completed and written to knowledge/image-datasets/audit_raw_results.json')
