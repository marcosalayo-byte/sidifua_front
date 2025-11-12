import { Component, Input, OnInit } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './../../services/api.service';
import { CommonModule } from '@angular/common'; // <-- 1. IMPORTA CommonModule

@Component({
  standalone: true, // <-- 2. AÑADE standalone: true
  imports: [ CommonModule ], // <-- 3. AÑADE imports: [CommonModule]
  selector: 'app-loader',
  templateUrl: './loader.component.html',
  styleUrls: ['./loader.component.css']
})
export class LoaderComponent implements OnInit {

  @Input() key: string;
  loading: boolean = false;

  constructor(private api: ApiService) { }

  ngOnInit(): void {
    this.api.getLoader().subscribe((value)=>{
      if(value.indexOf(this.key) > -1){
        this.loading = true;
      } else {
        this.loading = false;
      }
    })
  }
}
