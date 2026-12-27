import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  OnDestroy,
  OnInit,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { MatIconModule } from '@angular/material/icon';

export interface CarouselImage {
  src: string;
  alt: string;
  /** CSS object-position: which part stays visible when the photo is cropped. */
  position?: string;
}

const AUTOPLAY_MS = 5000;

@Component({
  selector: 'app-carousel',
  standalone: true,
  imports: [MatIconModule],
  templateUrl: './carousel.html',
  styleUrl: './carousel.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CarouselComponent implements OnInit, OnDestroy {
  readonly images = input.required<CarouselImage[]>();
  readonly label = input('Photos');

  readonly current = signal(0);
  readonly playing = signal(false);

  private readonly track = viewChild.required<ElementRef<HTMLElement>>('track');
  private readonly reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  private timer?: ReturnType<typeof setInterval>;

  ngOnInit(): void {
    if (!this.reducedMotion && this.images().length > 1) {
      this.play();
    }
  }

  ngOnDestroy(): void {
    this.pause();
  }

  // Manual navigation stops autoplay so photos don't move while someone is browsing.
  goTo(index: number): void {
    this.pause();
    this.scrollTo(index);
  }

  togglePlay(): void {
    if (this.playing()) {
      this.pause();
    } else {
      this.play();
    }
  }

  pause(): void {
    clearInterval(this.timer);
    this.playing.set(false);
  }

  // Keeps the dots in sync with swiping as well as the buttons.
  onScroll(): void {
    const el = this.track().nativeElement;
    this.current.set(Math.round(el.scrollLeft / el.clientWidth));
  }

  private play(): void {
    clearInterval(this.timer);
    this.playing.set(true);
    this.timer = setInterval(() => this.scrollTo(this.current() + 1), AUTOPLAY_MS);
  }

  private scrollTo(index: number): void {
    const count = this.images().length;
    const el = this.track().nativeElement;
    el.scrollTo({
      left: ((index + count) % count) * el.clientWidth,
      behavior: this.reducedMotion ? 'auto' : 'smooth',
    });
  }
}
