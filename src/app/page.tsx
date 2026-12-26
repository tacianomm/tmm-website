import Board from '@/components/Board';
import Carousel from '@/components/Carousel';
import JsonLd from '@/components/JsonLd';
import '@/styles/boards/main.css';
import '@/styles/boards/home2.css';
import '@/styles/boards/phone.css';
import '@/styles/hero.css';

export default function Home() {
  return (<><JsonLd path="/" /><Board name="phone" /><Board name="main" /><Board name="home2" /><Carousel /></>);
}
