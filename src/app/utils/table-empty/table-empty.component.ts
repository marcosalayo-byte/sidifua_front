import { Component, Input, OnInit } from '@angular/core';
import { isArray } from 'rxjs/internal/util/isArray';

@Component({
  selector: 'app-table-empty',
  templateUrl: './table-empty.component.html',
  styleUrls: ['./table-empty.component.css']
})
export class TableEmptyComponent implements OnInit {

  @Input() empty: boolean;
  @Input() list: any[];
  @Input() colspan: any;
  @Input() message: string;

  constructor() { }

  ngOnInit(): void {
  }

  isEmpty(): boolean{
    if(this.empty!=undefined){
      return this.empty;
    }else if(this.list!=undefined){
      return this.list.length==0;
    }
  }

}
