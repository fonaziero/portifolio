import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'app-stack',
  templateUrl: './stack.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Stack {}
