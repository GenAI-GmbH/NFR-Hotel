import { 
  Component, 
  Input, 
  OnInit, 
  OnDestroy, 
  ElementRef, 
  Renderer2,
  ViewChild,
  AfterViewInit 
} from '@angular/core';

export interface PremiumHeroData {
  imageIconPath: string;
  imageSmallPath?: string;
  imageAlt: string;
  badge?: string;
  title?: string;
  subtitle?: string;
  actions?: Array<{
    text: string;
    type: 'primary' | 'secondary';
    action: string;
  }>;
  stats?: {
    value1: number;
    label1: string;
  };
  features?: string[];
  metrics?: Array<{
    value: number;
    label: string;
  }>;
  showScrollIndicator?: boolean;
}

interface Particle {
  x: number;
  y: number;
  delay: number;
  duration: number;
}

@Component({
  selector: 'app-hero-with-one-image',
  templateUrl: './hero-with-one-image.component.html',
  styleUrls: ['./hero-with-one-image.component.css'],
})
export class HeroWithOneImageComponent implements OnInit, OnDestroy, AfterViewInit {
  @Input() data!: PremiumHeroData;
  
  componentLoaded = false;
  imageLoaded = false;
  particles: Particle[] = [];
  titleLines: string[] = [];
  displayedSubtitle = '';
  showCursor = true;
  @Input() language!: string; // NEW
  
  private typewriterInterval?: any;
  private cursorInterval?: any;
  private animationFrame?: number;
  private intersectionObserver?: IntersectionObserver;

  constructor(
    private elementRef: ElementRef,
    private renderer: Renderer2
  ) {
    this.generateParticles();
  }

  ngOnInit(): void {
    this.setupTitleLines();
    this.setupIntersectionObserver();
    
    // Component entrance animation
    setTimeout(() => {
      this.componentLoaded = true;
    }, 100);
  }

  ngAfterViewInit(): void {
    this.startTypewriterEffect();
    this.setupCountUpAnimations();
  }

  ngOnDestroy(): void {
    if (this.typewriterInterval) {
      clearInterval(this.typewriterInterval);
    }
    if (this.cursorInterval) {
      clearInterval(this.cursorInterval);
    }
    if (this.animationFrame) {
      cancelAnimationFrame(this.animationFrame);
    }
    if (this.intersectionObserver) {
      this.intersectionObserver.disconnect();
    }
  }

  onImageLoad(type: 'desktop' | 'mobile'): void {
    setTimeout(() => {
      this.imageLoaded = true;
      const heroImages = this.elementRef.nativeElement.querySelectorAll('.hero-image');
      heroImages.forEach((img: HTMLElement) => {
        this.renderer.addClass(img, 'loaded');
      });
    }, 300);
  }

  onImageError(event: Event): void {
    console.warn('Hero image failed to load:', event);
    // Fallback handling
    const target = event.target as HTMLImageElement;
    target.style.display = 'none';
  }

  onActionClick(action: any): void {
    // Emit event or handle action
    console.log('Action clicked:', action);
    // You can emit an event here or handle routing
  }

  private generateParticles(): void {
    for (let i = 0; i < 20; i++) {
      this.particles.push({
        x: Math.random() * 100,
        y: Math.random() * 100,
        delay: Math.random() * 8,
        duration: 8 + Math.random() * 4
      });
    }
  }

  private setupTitleLines(): void {
    if (this.data?.title) {
      // Split title into lines for staggered animation
      this.titleLines = this.data.title.split(' ').reduce((lines: string[], word: string, index: number) => {
        const lineIndex = Math.floor(index / 3); // 3 words per line approximately
        if (!lines[lineIndex]) {
          lines[lineIndex] = '';
        }
        lines[lineIndex] += (lines[lineIndex] ? ' ' : '') + word;
        return lines;
      }, []);
    }
  }

  private setupIntersectionObserver(): void {
    if ('IntersectionObserver' in window) {
      this.intersectionObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach(entry => {
            if (entry.isIntersecting) {
              this.triggerEntranceAnimations();
            }
          });
        },
        { threshold: 0.2 }
      );

      const heroContainer = this.elementRef.nativeElement.querySelector('.premium-hero-container');
      if (heroContainer) {
        this.intersectionObserver.observe(heroContainer);
      }
    }
  }

  private triggerEntranceAnimations(): void {
    // Trigger any additional entrance animations
    const elementsToAnimate = this.elementRef.nativeElement.querySelectorAll('[data-animate]');
    elementsToAnimate.forEach((el: HTMLElement, index: number) => {
      setTimeout(() => {
        this.renderer.addClass(el, 'animate-in');
      }, index * 100);
    });
  }

  private startTypewriterEffect(): void {
    if (!this.data?.subtitle) return;

    const fullText = this.data.subtitle;
    let currentIndex = 0;
    
    // Start cursor blinking
    this.cursorInterval = setInterval(() => {
      this.showCursor = !this.showCursor;
    }, 500);

    // Typewriter effect
    setTimeout(() => {
      this.typewriterInterval = setInterval(() => {
        if (currentIndex < fullText.length) {
          this.displayedSubtitle = fullText.substring(0, currentIndex + 1);
          currentIndex++;
        } else {
          clearInterval(this.typewriterInterval);
          // Stop cursor blinking after text is complete
          setTimeout(() => {
            this.showCursor = false;
          }, 2000);
        }
      }, 50);
    }, 800); // Start after title animation
  }

  private setupCountUpAnimations(): void {
    // Setup count-up animations for metrics and stats
    const countElements = this.elementRef.nativeElement.querySelectorAll('[countUp]');
    
    countElements.forEach((element: HTMLElement) => {
      const targetValue = parseInt(element.getAttribute('countUp') || '0');
      this.animateCountUp(element, targetValue);
    });
  }

  private animateCountUp(element: HTMLElement, targetValue: number): void {
    const duration = 2000; // 2 seconds
    const startTime = performance.now();
    const startValue = 0;

    const animate = (currentTime: number) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      
      // Easing function for smooth animation
      const easeOutQuart = 1 - Math.pow(1 - progress, 4);
      const currentValue = Math.floor(startValue + (targetValue - startValue) * easeOutQuart);
      
      element.textContent = this.formatNumber(currentValue);
      
      if (progress < 1) {
        this.animationFrame = requestAnimationFrame(animate);
      }
    };

    // Start animation when element is visible
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          requestAnimationFrame(animate);
          observer.unobserve(element);
        }
      });
    });
    
    observer.observe(element);
  }

  private formatNumber(value: number): string {
    if (value >= 1000000) {
      return (value / 1000000).toFixed(1) + 'M';
    } else if (value >= 1000) {
      return (value / 1000).toFixed(1) + 'K';
    }
    return value.toString();
  }

  // Public methods for external control
  public refreshAnimations(): void {
    this.componentLoaded = false;
    setTimeout(() => {
      this.componentLoaded = true;
      this.startTypewriterEffect();
    }, 100);
  }

  public pauseAnimations(): void {
    if (this.typewriterInterval) {
      clearInterval(this.typewriterInterval);
    }
    if (this.cursorInterval) {
      clearInterval(this.cursorInterval);
    }
  }

  public resumeAnimations(): void {
    this.startTypewriterEffect();
  }
}