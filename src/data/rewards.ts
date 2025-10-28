import { BadgeCheckIcon, SparklesIcon, Paintbrush, Crown, Zap, Star, Shield, Gift } from 'lucide-react';

export const REWARD_CATEGORIES = {
  BADGES: 'Badges & Titles',
  EFFECTS: 'Visual Effects',
  CUSTOMIZATION: 'Customization',
  SPECIAL: 'Special Items',
  PETS: 'Pet Items'
} as const;

export const DEFAULT_REWARDS = [
  {
    name: "Elite Communicator Badge",
    description: "A prestigious badge showcasing your exceptional communication skills. Adds a special glow effect to your messages.",
    points: 1000,
    image: "/rewards/elite-badge.svg",
    category: REWARD_CATEGORIES.BADGES,
    stock: 50
  },
  {
    name: "Rainbow Name Effect",
    description: "Make your name shine with a beautiful rainbow gradient effect in chat.",
    points: 800,
    image: "/rewards/rainbow-effect.svg",
    category: REWARD_CATEGORIES.EFFECTS,
    stock: 30
  },
  {
    name: "Golden Border Frame",
    description: "A luxurious golden border for your profile picture that shows your elite status.",
    points: 1500,
    image: "/rewards/golden-frame.svg",
    category: REWARD_CATEGORIES.CUSTOMIZATION,
    stock: 20
  },
  {
    name: "Message Sparkles",
    description: "Add magical sparkles to your messages that appear when others react to them.",
    points: 600,
    image: "/rewards/sparkles.svg",
    category: REWARD_CATEGORIES.EFFECTS,
    stock: 40
  },
  {
    name: "Custom Theme Creator",
    description: "Create and save your own custom color themes for the chat interface.",
    points: 2000,
    image: "/rewards/theme-creator.svg",
    category: REWARD_CATEGORIES.CUSTOMIZATION,
    stock: 10
  },
  {
    name: "VIP Badge",
    description: "An exclusive VIP badge that appears next to your name in all channels.",
    points: 3000,
    image: "/rewards/vip-badge.svg",
    category: REWARD_CATEGORIES.BADGES,
    stock: 5
  },
  {
    name: "Message Animations",
    description: "A set of smooth animations that play when you send messages.",
    points: 1200,
    image: "/rewards/animations.svg",
    category: REWARD_CATEGORIES.EFFECTS,
    stock: 25
  },
  {
    name: "Profile Spotlight",
    description: "A special spotlight effect that highlights your profile in the members list.",
    points: 900,
    image: "/rewards/spotlight.svg",
    category: REWARD_CATEGORIES.EFFECTS,
    stock: 35
  },
  {
    name: "Pet Food Bundle",
    description: "A special bundle of premium pet food to keep your virtual pet happy and healthy.",
    points: 500,
    image: "/rewards/pet-food.png",
    category: REWARD_CATEGORIES.PETS,
    stock: 100
  },
  {
    name: "Pet Toy Collection",
    description: "A collection of fun toys for your virtual pet to play with.",
    points: 700,
    image: "/rewards/pet-toys.png",
    category: REWARD_CATEGORIES.PETS,
    stock: 75
  },
  {
    name: "Pet Costume Set",
    description: "Adorable costumes to dress up your virtual pet in style.",
    points: 1000,
    image: "/rewards/pet-costume.png",
    category: REWARD_CATEGORIES.PETS,
    stock: 50
  },
  {
    name: "Pet House Upgrade",
    description: "A luxurious upgrade for your pet's living space.",
    points: 2000,
    image: "/rewards/pet-house.png",
    category: REWARD_CATEGORIES.PETS,
    stock: 25
  }
]; 