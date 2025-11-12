import { CommonModule } from '@angular/common';
import { Component, Input, OnInit } from '@angular/core';

@Component({
  standalone: true,
  imports: [CommonModule],
  selector: 'show-check',
  templateUrl: './show-check.component.html',
  styleUrls: ['./show-check.component.css']
})
export class ShowCheckComponent implements OnInit {

  @Input() valid: boolean;

  constructor() { }

  ngOnInit(): void {
  }

}
