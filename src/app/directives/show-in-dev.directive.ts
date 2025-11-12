import { Directive, OnInit, TemplateRef, ViewContainerRef } from '@angular/core';
import { environment } from './../../environments/environment';

@Directive({
  selector: '[showInDev]'
})
export class ShowInDevDirective implements OnInit {

  constructor(private templateRef: TemplateRef<any>, private viewContainerRef: ViewContainerRef) { }

  ngOnInit(){
    if(!environment.production){
      this.viewContainerRef.createEmbeddedView(this.templateRef);
    }
  }

}
