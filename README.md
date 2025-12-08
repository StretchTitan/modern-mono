# Nx and Angular 20 Workshop

Welcome to this hands-on workshop where you'll learn to build modern applications using Nx and Angular 20. We'll start from scratch and progressively build up to a fully functional application.

## Prerequisites

Before we begin, make sure you have:
- Node.js (version 18 or higher)
- npm, yarn, or pnpm package manager
- Git
- Your favorite code editor (VS Code recommended)

## Workshop Objectives

By the end of this workshop, you will:
- Understand Nx workspace structure and benefits
- Create and configure an Nx workspace with Angular 20
- Generate applications and libraries
- Build and serve your application
- Understand Nx's powerful development tools
- Modify and extend Angular applications within Nx

---

## Part 1: Setting Up the Foundation

```
nvm use
// nvm install 24.9.0
```

### Step 1: Create a New Nx Workspace

First, let's create a new Nx workspace with the angular-standalone preset:

```bash
npx create-nx-workspace@latest modern-workshop --preset=angular-standalone
```
1. Build - ESBuild
2. Style - SCSS
3. SSR - No
4. Test - Jest
3. E2E - Playwright
5. CI - Do it later

// Non presets option
// ```bash
// npx nx@latest init
// ```

When prompted:
- **Which CI provider would you like to use?** → Choose `skip` (we'll keep it simple)
- **Would you like remote caching to make your build faster?** → Choose `skip` for now

Navigate to your new workspace:

```bash
cd modern-workshop
```
<!-- 
### Step 2: Add Angular Support

Add the Nx Angular plugin to your workspace:

```bash
npx nx add @nx/angular
```

This will install the Angular plugin and all necessary dependencies, including Angular 20 -->

### Step 3: Verify Your Setup

Check that everything is working:

```bash
nx --version
```

You should see output showing both Nx and Angular versions.

---

<!-- ## Part 2: Creating Your First Angular Application

### Step 4: Generate an Angular Application

Create your first Angular application:

```bash
nx g @nx/angular:app frontend
```

When prompted:
- **Which stylesheet format would you like to use?** → Choose `CSS` or `SCSS`
- **Do you want to enable Server-Side Rendering (SSR) and Static Site Generation (SSG/Prerendering)?** → Choose `No` for simplicity
- **Would you like to use standalone components?** → Choose `Yes` (Angular 20 best practice)

### Step 5: Explore the Generated Structure

Your workspace now looks like this:

```
modern-workshop/
├── apps/
│   ├── frontend/           # Your Angular app
│   └── frontend-e2e/       # End-to-end tests
├── libs/                   # Shared libraries (empty for now)
├── tools/                  # Custom tools and scripts
├── nx.json                 # Nx workspace configuration
├── package.json            # Dependencies
└── tsconfig.base.json      # TypeScript configuration
``` -->

### Step 6: Serve Your Application

Start the development server:

```bash
nx serve modern-workshop
```

Open your browser to `http://localhost:4200` and you should see your Angular application running!

---

## Part 3: Understanding Nx Commands

### Step 7: Essential Nx Commands

Try these commands to understand what Nx provides:

```bash
# Build the application
nx build modern-workshop

# Run unit tests
nx test modern-workshop

# Run linting
nx lint modern-workshop

# Run e2e tests
nx e2e modern-workshop-e2e

# Show dependency graph (opens in browser)
nx graph
```

<!-- ### Step 8: Generate a Library

Create a shared library:

```bash
nx g @nx/angular:library shared-ui
```

When prompted:
- **What should be the import path of the library?** → Press Enter to accept default
- **Which stylesheet format would you like to use?** → Match your app choice

This creates a reusable library at `libs/shared-ui/`.

--- -->

## Part 4: Code Modification Exercises

### Exercise 1: Create a Custom Component


```bash
nx g @nx/angular:component notification --project=modern-workshop --export
```

This creates a button component that you can use across applications.

### Exercise 2: Update the Button Component

Edit `libs/shared-ui/src/lib/button/button.component.ts`:

```typescript
import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'lib-button',
  standalone: true,
  imports: [CommonModule],
  template: `
    <button 
      [class]="buttonClasses" 
      [disabled]="disabled"
      (click)="onClick()">
      {{ text }}
    </button>
  `,
  styles: [`
    .btn {
      padding: 0.5rem 1rem;
      border: none;
      border-radius: 0.25rem;
      cursor: pointer;
      font-weight: 500;
      transition: all 0.2s;
    }
    
    .btn-primary {
      background-color: #3b82f6;
      color: white;
    }
    
    .btn-primary:hover:not(:disabled) {
      background-color: #2563eb;
    }
    
    .btn-secondary {
      background-color: #6b7280;
      color: white;
    }
    
    .btn-secondary:hover:not(:disabled) {
      background-color: #4b5563;
    }
    
    .btn:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }
  `]
})
export class ButtonComponent {
  @Input() text = 'Button';
  @Input() variant: 'primary' | 'secondary' = 'primary';
  @Input() disabled = false;

  get buttonClasses() {
    return `btn btn-${this.variant}`;
  }

  onClick() {
    console.log('Button clicked!');
  }
}
```

### Exercise 3: Use the Component in Your App

Update `apps/frontend/src/app/app.component.ts`:

```typescript
import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ButtonComponent } from '@modern-workshop/shared-ui';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, ButtonComponent],
  template: `
    <div style="padding: 2rem;">
      <h1>Welcome to Modern Workshop!</h1>
      <p>This is an Angular 20 app built with Nx.</p>
      
      <div style="margin: 1rem 0;">
        <lib-button 
          text="Primary Button" 
          variant="primary">
        </lib-button>
        
        <lib-button 
          text="Secondary Button" 
          variant="secondary"
          style="margin-left: 1rem;">
        </lib-button>
      </div>
    </div>
  `,
  styles: []
})
export class AppComponent {
  title = 'frontend';
}
```

### Exercise 4: Test Your Changes

Run the development server again:

```bash
nx serve frontend
```

You should now see your custom buttons on the page!

---

## Part 5: Advanced Nx Features

### Exercise 5: Add a Feature Library

Create a feature library for user management:

```bash
nx g @nx/angular:library feature-users --routing
```

### Exercise 6: Generate More Components

Create components for the users feature:

```bash
nx g @nx/angular:component user-list --project=feature-users
nx g @nx/angular:component user-detail --project=feature-users
```

### Exercise 7: Run Tests and Linting

Ensure code quality across your workspace:

```bash
# Test everything
nx run-many -t test

# Lint everything
nx run-many -t lint

# Build everything
nx run-many -t build
```

---

## Part 6: Exploring the Dependency Graph

### Exercise 8: Visualize Your Architecture

Run the dependency graph to see how your apps and libraries relate:

```bash
nx graph
```

This opens an interactive visualization showing:
- Your applications and libraries
- Dependencies between them
- How changes affect different parts of your workspace

---

## What We've Accomplished

✅ Set up a modern Nx workspace with Angular 20  
✅ Created applications and libraries  
✅ Built reusable components  
✅ Understood Nx commands and tooling  
✅ Explored dependency visualization  

## Next Steps

Now that you have a solid foundation, you can:

1. **Add More Features**: Create additional libraries and applications
2. **Set up Testing**: Explore Jest and Cypress testing capabilities
3. **Add Storybook**: Document and develop components in isolation
4. **Explore Micro Frontends**: Build scalable front-end architectures
5. **CI/CD Integration**: Set up continuous integration with Nx Cloud

## Troubleshooting

### Common Issues:

**Port already in use**:
```bash
nx serve frontend --port=4201
```

**Clear Nx cache**:
```bash
nx reset
```

**Update dependencies**:
```bash
npm update
nx migrate latest
```

---

## Workshop Complete! 🎉

You now have hands-on experience with Nx and Angular 20. The workspace you've created serves as a foundation for building scalable, maintainable applications.

### Resources for Continued Learning:

- [Nx Documentation](https://nx.dev)
- [Angular 20 Documentation](https://angular.dev)
- [Nx Community](https://github.com/nrwl/nx)

Happy coding!