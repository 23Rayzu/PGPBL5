import { Injectable } from '@angular/core';
import { ref, push, onValue, remove, get, update } from 'firebase/database';
import { database } from './firebase.service'; // pastikan sudah konfigurasi Firebase

@Injectable({
  providedIn: 'root'
})
export class DataService {

  constructor() {}

  // Save a new point
  savePoint(point: { name: string, coordinates: string }) {
    const pointsRef = ref(database, 'points');
    return push(pointsRef, point);
  }

  // Get all points
  getPoints() {
    const pointsRef = ref(database, 'points');
    return new Promise((resolve, reject) => {
      onValue(pointsRef, (snapshot) => {
        resolve(snapshot.val());
      }, reject);
    });
  }

  // Delete a point by key
  deletePoint(key: string) {
    const pointRef = ref(database, `points/${key}`);
    return remove(pointRef);
  }

  // Get single point by key
  getPoint(key: string) {
    const pointRef = ref(database, `points/${key}`);
    return new Promise((resolve, reject) => {
      get(pointRef).then(snapshot => resolve(snapshot.val())).catch(reject);
    });
  }

  // Update point by key
  updatePoint(key: string, point: { name: string; coordinates: string }) {
    const pointRef = ref(database, `points/${key}`);
    return update(pointRef, point);
  }
}
