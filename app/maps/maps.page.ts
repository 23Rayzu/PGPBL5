import { Component, OnInit, AfterViewInit, inject } from '@angular/core';
import * as L from 'leaflet';
import { DataService } from '../data.service';

// Default icon setup to ensure markers appear correctly.
// Placing this at the top is a clean convention.
const iconRetinaUrl = 'assets/icon/marker-icon-2x.png';
const iconUrl = 'assets/icon/marker-icon.png';
const shadowUrl = 'assets/icon/marker-shadow.png';
const iconDefault = L.icon({
  iconRetinaUrl,
  iconUrl,
  shadowUrl,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  tooltipAnchor: [16, -28],
  shadowSize: [41, 41]
});
L.Marker.prototype.options.icon = iconDefault;

@Component({
  selector: 'app-maps',
  templateUrl: './maps.page.html',
  styleUrls: ['./maps.page.scss'],
  standalone: false,
})
// CHANGED: Implement AfterViewInit instead of just OnInit
export class MapsPage implements OnInit, AfterViewInit {
  map!: L.Map;
  private dataService = inject(DataService);

  constructor() {}

  ngOnInit() {
    // ngOnInit is best for non-DOM related initializations.
    // We will initialize the map in ngAfterViewInit.
  }

  // ADDED: ngAfterViewInit lifecycle hook
  ngAfterViewInit() {
    // This hook ensures the <div id="map"> is ready.
    this.initMap();
  }

  // ADDED: A dedicated method for map initialization
  private initMap() {
    this.map = L.map('map').setView([-7.7956, 110.3695], 13);

    const osm = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors'
    });
    osm.addTo(this.map);

    // Load the points from the service
    this.loadPoints();

    // Set up the event listener for popups once
    this.map.on('popupopen', (e) => {
      const popup = e.popup;
      const deleteLink = popup.getElement()?.querySelector('.delete-link');
      if (deleteLink) {
        deleteLink.addEventListener('click', (event) => {
          event.preventDefault();
          const key = (event.target as HTMLElement).dataset['key'];
          if (key) {
            this.deletePoint(key, popup.getLatLng());
          }
        });
      }
    });
  }

  async loadPoints() {
    const points: any = await this.dataService.getPoints();
    if (!points) return;

    for (const key in points) {
      if (points.hasOwnProperty(key)) {
        const point = points[key];
        const coordinates = point.coordinates.split(',').map((c: string) => parseFloat(c));
        const marker = L.marker(coordinates as L.LatLngExpression).addTo(this.map);

        // FIXED: Used backticks (`) for template literal string
        marker.bindPopup(
          `<b>${point.name}</b><br>
           <a href="/editpoint/${key}">Edit</a> |
           <a href="#" class="delete-link" data-key="${key}">Delete</a>`
        );
      }
    }
  }

  async deletePoint(key: string, latLng: L.LatLng | undefined) {
    await this.dataService.deletePoint(key);
    if (latLng) {
      this.map.eachLayer((layer) => {
        if (layer instanceof L.Marker && layer.getLatLng().equals(latLng)) {
          this.map.removeLayer(layer);
        }
      });
    }
  }
}
