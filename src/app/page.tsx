import Board from '@/components/Board';
import '@/styles/boards/main.css';
import '@/styles/boards/home2.css';
import '@/styles/boards/phone.css';

export default function Home() {
  return (<><Board name="phone" /><Board name="main" /><Board name="home2" /></>);
}
