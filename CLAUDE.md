# DeviceWars - Claude Code Project

## Project Overview
DeviceWars is an interactive device battler game that transforms your computer specifications into RPG-style combat statistics. Users can select devices and watch them battle using real hardware specifications converted into game stats.

## Technology Stack
- **Framework**: Next.js 15.0.2 with React 18
- **Styling**: Tailwind CSS + Custom CSS
- **Icons**: Lucide React
- **Deployment**: GitHub Pages with static export
- **Development**: Turbopack for fast development builds

## Project Structure
```
device-battler/
├── src/
│   ├── app/
│   │   ├── page.js          # Main game component
│   │   └── styles/
│   │       └── styles.css   # Custom styles
│   ├── components/
│   │   └── ui/              # Reusable UI components
│   └── data/
│       └── devices.js       # Device specifications database
├── public/
│   └── assets/              # Game assets (character images)
├── .github/
│   └── workflows/
│       └── deploy.yml       # GitHub Pages deployment
└── next.config.mjs          # Next.js configuration
```

## Key Features
- **Device Selection**: Choose from various computer models
- **Real-time Combat**: Automated battle system with animations
- **Tabbed Interface**: Clean separation of combat stats and technical specs
- **Modern UI**: Glassmorphism design with smooth animations
- **Responsive Design**: Works on all device sizes
- **Live Battle Log**: Real-time combat updates

## Game Mechanics
### Stat Conversion
`src/lib/stats.js` maps each spec onto a narrow stat range on a log scale (`STAT_RANGES`), so every
doubling of a spec is worth the same step.
- **HP**: storage. **Regen**: storage speed
- **Attack**: multi-core Geekbench. **Speed** (who strikes first, dodging): single-core Geekbench
- **Defense**: performance cores, plus efficiency cores at half weight
- **Magic Power**: GPU cores. **Magic Defense**: efficiency cores
- **Mana**: RAM (a spell costs a flat 40)
- **Cooling**: fanless starts strong and fades, tower starts slow and ramps up, fan is steady

Balance target (24 Dec 2026, 1,000 simulated fights for each of the 351 pairs): the better device is the
favourite, no pair is 99% certain, half of all fights last 7 rounds or fewer. Before this it was 92% of
pairs. Re-measure after changing a range or adding a device far outside the current specs.

### Rank System
Ranks (Archangel ... Skeleton) come from the single-core Geekbench score. They set the title, the glow
and the character picture only; they do not change the fight.

## Development Commands
```bash
# Development server
npm run dev

# Production build
npm run build

# Linting
npm run lint

# Static export (for GitHub Pages)
npm run export
```

## UI/UX Design Philosophy
The interface was redesigned from a cluttered technical display to a modern, user-friendly experience:

### Before (Issues)
- Information overload with all specs visible at once
- Poor visual hierarchy
- Medieval theme felt outdated
- No clear organization of information

### After (Solutions)
- **Tabbed Interface**: Combat vs Technical specs separated
- **Progressive Disclosure**: Only essential info visible initially
- **Modern Design**: Clean gradients, glassmorphism, smooth animations
- **Visual Hierarchy**: HP/Mana bars prominent, secondary stats organized in grids
- **Better Typography**: Modern font stack with proper spacing

## Deployment
The project automatically deploys to GitHub Pages via GitHub Actions:
1. Push to `main` branch triggers deployment
2. Next.js builds static export in `out/` directory  
3. GitHub Pages serves the static files
4. Available at: `https://arielsoothy.github.io/DeviceWars/`

## Configuration Notes
- **basePath**: Set to `/DeviceWars` for GitHub Pages deployment
- **Static Export**: Configured for client-side only deployment
- **Image Optimization**: Disabled for static hosting compatibility
- **Trailing Slashes**: Enabled for better GitHub Pages compatibility

## Recent Updates (2025-08-23)
### UI/UX Complete Redesign
- **Modern Battle Arena**: Complete redesign from medieval theme to modern glassmorphism
- **Fixed Issues**: 
  - ✅ Image loading on GitHub Pages (basePath configuration)
  - ✅ Text mirroring issues (separate image and text transforms)
  - ✅ Layout structure and responsive design
- **New Design Features**:
  - Clean fighter cards with character-first display
  - Modern gradient backgrounds and smooth animations  
  - Professional battle interface with symmetric layout
  - Proper visual hierarchy and spacing

### Current Status
- **Deployment**: Auto-deploys to https://arielsoothy.github.io/DeviceWars/
- **Layout**: Works at 360, 390 and 1280 px wide. On phones both fighters sit side by side during a fight

## Future Enhancements
- [ ] Add more device types (smartphones, tablets, gaming consoles)
- [ ] Implement multiplayer battles
- [ ] Add sound effects and music
- [ ] Create tournament mode
- [ ] Add device comparison tool
- [ ] Implement save/load game states

## Development Notes
This project was built with modern web development best practices:
- Component-based architecture
- Responsive design patterns  
- Performance optimized with Next.js
- Accessible UI components
- Clean code structure with proper separation of concerns

## License
Open source project - feel free to contribute or fork!