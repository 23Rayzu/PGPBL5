import { Component, AfterViewInit, inject } from '@angular/core';
import { NavController, AlertController } from '@ionic/angular';
import { DataService } from '../data.service';
import * as L from 'leaflet';

// Setup ikon default untuk Leaflet
const iconDefault = L.icon({
  iconRetinaUrl: 'assets/icon/marker-icon-2x.png',
  iconUrl: 'assets/icon/marker-icon.png',
  shadowUrl: 'assets/icon/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  tooltipAnchor: [16, -28],
  shadowSize: [41, 41]
});
L.Marker.prototype.options.icon = iconDefault;

@Component({
  selector: 'app-createpoint',
  templateUrl: './createpoint.page.html',
  styleUrls: ['./createpoint.page.scss'],
  standalone: false,
})
// DIUBAH: Terapkan AfterViewInit untuk inisialisasi peta
export class CreatepointPage implements AfterViewInit {
  name = '';
  coordinates = '';
  map!: L.Map;

  private navCtrl = inject(NavController);
  private alertCtrl = inject(AlertController);
  private dataService = inject(DataService);

  constructor() {}

  // DIUBAH: Gunakan ngAfterViewInit untuk memastikan DOM siap
  ngAfterViewInit() {
    this.initMap();
  }

  initMap() {
    const initialCoords: L.LatLngTuple = [-7.7956, 110.3695]; // Koordinat awal di Yogyakarta
    this.map = L.map('mapcreate').setView(initialCoords, 13);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors'
    }).addTo(this.map);

    const tooltip = 'Geser marker ini untuk memilih lokasi';
    const marker = L.marker(initialCoords, { draggable: true }).addTo(this.map);
    marker.bindPopup(tooltip).openPopup();

    // BARU: Set nilai koordinat awal saat peta dimuat
    this.updateCoordinates(marker.getLatLng());

    // Event listener saat marker selesai digeser
    marker.on('dragend', (e) => {
      this.updateCoordinates(e.target.getLatLng());
    });
  }

  // BARU: Fungsi untuk memformat dan memperbarui koordinat
  updateCoordinates(latlng: L.LatLng) {
    this.coordinates = `${latlng.lat.toFixed(6)},${latlng.lng.toFixed(6)}`;
  }

  async save() {
    if (this.name && this.coordinates) {
      try {
        await this.dataService.savePoint({
          name: this.name,
          coordinates: this.coordinates
        });
        this.navCtrl.back();
      } catch (error: any) {
        const alert = await this.alertCtrl.create({
          header: 'Save Failed',
          message: error.message,
          buttons: ['OK'],
        });
        await alert.present();
      }
    }
  }
}
