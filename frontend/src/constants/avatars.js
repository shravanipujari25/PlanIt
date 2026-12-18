import owlImg from '../assets/characters/owl.svg'
import foxImg from '../assets/characters/fox.svg'
import pandaImg from '../assets/characters/panda.svg'
import lionImg from '../assets/characters/lion.svg'
import catImg from '../assets/characters/cat.svg'
import rabbitImg from '../assets/characters/rabbit.svg'
import penguinImg from '../assets/characters/penguin.svg'
import koalaImg from '../assets/characters/koala.svg'
import robotImg from '../assets/characters/robot.svg'
import bearImg from '../assets/characters/bear.svg'
import duckImg from '../assets/characters/duck.svg'
import turtleImg from '../assets/characters/turtle.svg'

export const PERSONALITY_AVATARS = [
  {
    id: 'owl',
    name: 'The Thinker',
    character: 'Owl',
    description: 'Curious and thoughtful.',
    image: owlImg,
    pastelBg: 'bg-indigo-100/80',
  },
  {
    id: 'fox',
    name: 'The Strategist',
    character: 'Fox',
    description: 'Smart and organized.',
    image: foxImg,
    pastelBg: 'bg-orange-100/80',
  },
  {
    id: 'panda',
    name: 'The Chill One',
    character: 'Panda',
    description: 'Calm and easygoing.',
    image: pandaImg,
    pastelBg: 'bg-slate-100',
  },
  {
    id: 'lion',
    name: 'The Achiever',
    character: 'Lion',
    description: 'Determined and ambitious.',
    image: lionImg,
    pastelBg: 'bg-amber-100/80',
  },
  {
    id: 'cat',
    name: 'The Creator',
    character: 'Cat',
    description: 'Imaginative and artistic.',
    image: catImg,
    pastelBg: 'bg-pink-100/80',
  },
  {
    id: 'rabbit',
    name: 'The Hustler',
    character: 'Rabbit',
    description: 'Energetic and hardworking.',
    image: rabbitImg,
    pastelBg: 'bg-purple-100/80',
  },
  {
    id: 'penguin',
    name: 'The Perfectionist',
    character: 'Penguin',
    description: 'Precise and detail-oriented.',
    image: penguinImg,
    pastelBg: 'bg-sky-100/80',
  },
  {
    id: 'koala',
    name: 'The Dreamer',
    character: 'Koala',
    description: 'Creative and optimistic.',
    image: koalaImg,
    pastelBg: 'bg-slate-200/70',
  },
  {
    id: 'robot',
    name: 'The Techie',
    character: 'Robot',
    description: 'Innovative and curious.',
    image: robotImg,
    pastelBg: 'bg-cyan-100/80',
  },
  {
    id: 'bear',
    name: 'The Explorer',
    character: 'Bear',
    description: 'Adventurous and independent.',
    image: bearImg,
    pastelBg: 'bg-rose-100/80',
  },
  {
    id: 'duck',
    name: 'The Optimist',
    character: 'Duck',
    description: 'Cheerful and positive.',
    image: duckImg,
    pastelBg: 'bg-yellow-100/80',
  },
  {
    id: 'turtle',
    name: 'The Focused One',
    character: 'Turtle',
    description: 'Patient and consistent.',
    image: turtleImg,
    pastelBg: 'bg-emerald-100/80',
  },
]

export function getAvatarById(id) {
  return (
    PERSONALITY_AVATARS.find((avatar) => avatar.id === id) ||
    PERSONALITY_AVATARS[0]
  )
}
