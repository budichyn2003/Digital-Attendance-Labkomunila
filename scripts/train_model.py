"""
Script Python untuk Training Model Face Recognition
Lokasi: scripts/train_model.py

Petunjuk Penggunaan:
1. Pastikan file training tersimpan di: public/training_data/
2. Struktur folder:
   public/training_data/
   ├── STU001/
   │   ├── photo_1.jpg
   │   ├── photo_2.jpg
   │   └── metadata.json
   └── STU002/
       ├── photo_1.jpg
       └── metadata.json

3. Run script ini setelah menerima 10 foto dari registry
4. Model akan diupdate dan disimpan di: public/models/face_recognition_model.pkl

Dependencies:
- opencv-python
- numpy
- pickle
- scikit-learn (untuk feature extraction)
- pillow
"""

import os
import pickle
import json
from pathlib import Path
import numpy as np
from datetime import datetime

# TODO: Implementasi dengan model Anda
# Ganti import ini dengan model actual Anda

class FaceRecognitionTrainer:
    def __init__(self, model_path='public/models/face_recognition_model.pkl', training_data_path='public/training_data'):
        self.model_path = model_path
        self.training_data_path = training_data_path
        self.model = self.load_model()
        
    def load_model(self):
        """Load model PKL yang sudah ada atau buat baru"""
        if os.path.exists(self.model_path):
            with open(self.model_path, 'rb') as f:
                return pickle.load(f)
        return {
            'students': {},
            'features': [],
            'labels': [],
            'trained_at': None
        }
    
    def extract_features(self, image_path):
        """Extract features dari foto (160x160 pixels)"""
        # TODO: Implementasi feature extraction menggunakan model Anda
        # Untuk saat ini, return random features sebagai placeholder
        return np.random.rand(128).tolist()
    
    def train_new_student(self, student_id, student_name, photo_paths):
        """Train model dengan data mahasiswa baru"""
        print(f"Training student: {student_name} ({student_id})")
        
        features_list = []
        for idx, photo_path in enumerate(photo_paths):
            if os.path.exists(photo_path):
                features = self.extract_features(photo_path)
                features_list.append(features)
                print(f"  Extracted features from photo {idx + 1}/10")
        
        if features_list:
            # Simpan ke model
            self.model['students'][student_id] = {
                'name': student_name,
                'features': features_list,
                'created_at': datetime.now().isoformat(),
                'photo_count': len(features_list)
            }
            print(f"  Successfully added {student_id} to model")
            return True
        return False
    
    def load_all_training_data(self):
        """Load semua data training dari folder"""
        if not os.path.exists(self.training_data_path):
            return []
        
        students_data = []
        for student_dir in os.listdir(self.training_data_path):
            student_path = os.path.join(self.training_data_path, student_dir)
            metadata_path = os.path.join(student_path, 'metadata.json')
            
            if os.path.isdir(student_path) and os.path.exists(metadata_path):
                with open(metadata_path, 'r') as f:
                    metadata = json.load(f)
                
                # Get all photo files
                photos = [os.path.join(student_path, f) for f in os.listdir(student_path) if f.endswith(('.jpg', '.jpeg', '.png'))]
                
                if photos:
                    students_data.append({
                        'student_id': student_dir,
                        'name': metadata.get('name'),
                        'photos': photos,
                        'metadata': metadata
                    })
        
        return students_data
    
    def save_model(self):
        """Save model ke file PKL"""
        self.model['trained_at'] = datetime.now().isoformat()
        
        os.makedirs(os.path.dirname(self.model_path), exist_ok=True)
        with open(self.model_path, 'wb') as f:
            pickle.dump(self.model, f)
        
        print(f"Model saved to {self.model_path}")
    
    def train_all(self):
        """Train model dengan semua data di training_data folder"""
        students_data = self.load_all_training_data()
        
        if not students_data:
            print("No training data found")
            return False
        
        print(f"Found {len(students_data)} students to train")
        
        for student in students_data:
            self.train_new_student(
                student['student_id'],
                student['name'],
                student['photos']
            )
        
        self.save_model()
        return True


def main():
    """Main function untuk training"""
    trainer = FaceRecognitionTrainer()
    
    # Train dengan semua data
    if trainer.train_all():
        print("Training completed successfully!")
    else:
        print("Training failed - no data found")


if __name__ == '__main__':
    main()
