import car1 from '../assets/images/car-1.png'
import car2 from '../assets/images/car-2.png'
import car3 from '../assets/images/car-3.png'
import car4 from '../assets/images/car-4.png'
import car5 from '../assets/images/car-5.png'
import car6 from '../assets/images/car-6.png'
import car7 from '../assets/images/car-7.png'
import car8 from '../assets/images/car-8.png'

export interface FleetCar {
  id: string
  brand: string
  model: string
  category: string
  horsepower: string
  dailyRate: string
  description: string
  image: string
}

export const FLEET_CARS: FleetCar[] = [
  {
    id: 'db12',
    brand: 'ASTON MARTIN',
    model: 'DB12',
    category: 'GRAND TOURER',
    horsepower: '671 HP',
    dailyRate: 'AED 5,200 / DAY',
    description:
      'The British grand tourer at its most assured. Long bonnet, hand-stitched cabin, and a V8 that turns Sheikh Zayed Road into a private runway.',
    image: car1,
  },
  {
    id: 'chiron',
    brand: 'BUGATTI',
    model: 'Chiron',
    category: 'HYPERCAR',
    horsepower: '1,500 HP',
    dailyRate: 'AED 28,000 / DAY',
    description:
      'Sixteen cylinders and four turbos, tamed by the sea. Delivered with a concierge, a full tank, and a quiet word about where it likes to stretch.',
    image: car2,
  },
  {
    id: 'jesko',
    brand: 'KOENIGSEGG',
    model: 'Jesko',
    category: 'HYPERCAR',
    horsepower: '1,600 HP',
    dailyRate: 'AED 34,000 / DAY',
    description:
      'Carbon in every direction, a dihedral door, and a cabin that feels machined rather than built. For the one night you want the whole marina to turn heads.',
    image: car3,
  },
  {
    id: 'continental-gt',
    brand: 'BENTLEY',
    model: 'Continental GT',
    category: 'GRAND TOURER',
    horsepower: '650 HP',
    dailyRate: 'AED 4,800 / DAY',
    description:
      'Deep blue over cream hide. The car for an evening that starts at the opera and ends at a villa gate in Emirates Hills.',
    image: car4,
  },
  {
    id: 'revuelto',
    brand: 'LAMBORGHINI',
    model: 'Revuelto',
    category: 'SUPERCAR',
    horsepower: '1,001 HP',
    dailyRate: 'AED 9,500 / DAY',
    description:
      'Naturally aspirated V12 fury paired with tri-motor electric torque. Razor-sharp aerodynamics engineered for midnight sprints across Downtown.',
    image: car5,
  },
  {
    id: 'sf90',
    brand: 'FERRARI',
    model: 'SF90 Stradale',
    category: 'SUPERCAR',
    horsepower: '986 HP',
    dailyRate: 'AED 8,900 / DAY',
    description:
      'Maranello’s flagship plug-in hybrid. Instantaneous throttle response and sculpted Rosso Corsa lines built to command every valet arrival.',
    image: car6,
  },
  {
    id: 'gt3-rs',
    brand: 'PORSCHE',
    model: '911 GT3 RS',
    category: 'TRACK',
    horsepower: '518 HP',
    dailyRate: 'AED 6,400 / DAY',
    description:
      'Active swan-neck aero, 9,000 RPM flat-six precision, and motorsport DNA distilled for purists who measure every apex.',
    image: car7,
  },
  {
    id: 'cullinan',
    brand: 'ROLLS-ROYCE',
    model: 'Cullinan',
    category: 'ULTRA-LUXURY SUV',
    horsepower: '563 HP',
    dailyRate: 'AED 7,200 / DAY',
    description:
      'Effortless magic-carpet composure in Arctic White. Whisper-quiet sanctuary for private terminal transfers and desert estate arrivals.',
    image: car8,
  },
]
