import Board, { HeroPreload } from '@/components/Board';
import JsonLd from '@/components/JsonLd';
import '@/styles/boards/main.css';
import '@/styles/boards/home2.css';
import '@/styles/boards/phone.css';

export default function Home() {
  return (<><JsonLd path="/" /><HeroPreload slug="fractal-0" /><Board name="phone" /><Board name="main" /><Board name="home2" /></>);
}
