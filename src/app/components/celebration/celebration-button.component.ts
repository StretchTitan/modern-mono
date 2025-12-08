import { Component, signal, OnDestroy, input, OnInit, effect } from '@angular/core';
import { CommonModule } from '@angular/common';

interface ConfettiParticle {
  id: number;
  x: number;
  y: number;
  vx: number; // velocity x
  vy: number; // velocity y
  color: string;
  size: number;
  rotation: number;
  rotationSpeed: number;
  delay: number;
}

@Component({
  selector: 'celebration-button',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './celebration-button.component.html',
  styleUrls: ['./celebration-button.component.scss']
})
export class CelebrationButtonComponent implements OnDestroy {
  // Angular signals
  isCelebrating = signal(false);
  confettiParticles = signal<ConfettiParticle[]>([]);
  celebrationProgress = signal(0);

  // Private properties
  private animationInterval: number | null = null;
  private progressInterval: number | null = null;

//   ngOnInit() {
//     // Initialization logic if needed
//     effect(() => {
//       if (this.isCelebrating()) {
//         this.celebrationProgress.set(0);
        
//         // Create confetti particles
//         this.createConfettiParticles();
        
//         // Start progress tracking
//         this.startProgressTracking();
        
//         // Start confetti animation
//         this.animateConfetti();
        
//         // Stop celebration after 10 seconds
//         setTimeout(() => {
//           this.stopCelebration();
//         }, 5000);
//       } else {
//         this.stopCelebration();
//       }
//     });
//   }

  startCelebration() {
    if (this.isCelebrating()) {
      return; // Already celebrating
    }

    this.isCelebrating.set(true);
    this.celebrationProgress.set(0);
    
    // Create confetti particles
    this.createConfettiParticles();
    
    // Start progress tracking
    this.startProgressTracking();
    
    // Start confetti animation
    this.animateConfetti();
    
    // Stop celebration after 10 seconds
    setTimeout(() => {
      this.stopCelebration();
    }, 5000);
  }

  private createConfettiParticles() {
    const colors = [
      '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', 
      '#FFEAA7', '#DDA0DD', '#FF9F43', '#74B9FF'
    ];
    
    const particles: ConfettiParticle[] = [];
    const particleCount = 100;
    
    for (let i = 0; i < particleCount; i++) {
      particles.push({
        id: i,
        x: Math.random() * window.innerWidth,
        y: -10,
        vx: (Math.random() - 0.5) * 6, // Random horizontal velocity
        vy: Math.random() * 3 + 2, // Random downward velocity
        color: colors[Math.floor(Math.random() * colors.length)],
        size: Math.random() * 8 + 3, // Random size between 3-11px
        rotation: Math.random() * 360,
        rotationSpeed: (Math.random() - 0.5) * 8, // Random rotation speed
        delay: Math.random() * 2000 // Stagger animation start
      });
    }

    this.confettiParticles.set(particles);
  }

  private animateConfetti() {
    if (!this.isCelebrating()) {
      return;
    }

    const particles = this.confettiParticles();
    const updatedParticles = particles.map(particle => ({
      ...particle,
      x: particle.x + particle.vx,
      y: particle.y + particle.vy,
      vy: particle.vy + 0.1, // Gravity effect
      rotation: particle.rotation + particle.rotationSpeed
    })).filter(particle => 
      particle.y < window.innerHeight + 20 && // Remove particles that fell off screen
      particle.x > -20 && particle.x < window.innerWidth + 20 // Remove particles off screen horizontally
    );

    this.confettiParticles.set(updatedParticles);

    if (this.isCelebrating()) {
      this.animationInterval = window.requestAnimationFrame(() => this.animateConfetti());
    }
  }

  private startProgressTracking() {
    const duration = 5000; // 5 seconds
    const interval = 100; // Update every 100ms
    const increment = (interval / duration) * 100;
    
    this.progressInterval = window.setInterval(() => {
      const currentProgress = this.celebrationProgress();
      if (currentProgress >= 100) {
        this.stopProgressTracking();
        return;
      }
      this.celebrationProgress.set(Math.min(currentProgress + increment, 100));
    }, interval);
  }

  private stopProgressTracking() {
    if (this.progressInterval) {
      clearInterval(this.progressInterval);
      this.progressInterval = null;
    }
  }

  private stopCelebration() {
    this.isCelebrating.set(false);
    this.confettiParticles.set([]);
    this.celebrationProgress.set(0);
    
    if (this.animationInterval) {
      cancelAnimationFrame(this.animationInterval);
      this.animationInterval = null;
    }
    
    this.stopProgressTracking();
  }

  ngOnDestroy() {
    this.stopCelebration();
  }
}
