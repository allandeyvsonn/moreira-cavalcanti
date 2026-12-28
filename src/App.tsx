import ChamadaFinal from './components/ChamadaFinal/ChamadaFinal';
import ComoFunciona from './components/ComoFunciona/ComoFunciona';
import Contato from './components/Contato/Contato';
import Depoimentos from './components/Depoimentos/Depoimentos';
import Diferenciais from './components/Diferenciais/Diferenciais';
import Duvidas from './components/Duvidas/Duvidas';
import Jornada from './components/Jornada/Jornada';
import BotaoAnimacoes from './components/BotaoAnimacoes/BotaoAnimacoes';
import Navbar from './components/Navbar/Navbar';
import Numeros from './components/Numeros/Numeros';
import Palco from './components/Palco/Palco';
import Rodape from './components/Rodape/Rodape';

export default function App() {
  return (
    <>
      <Navbar />
      <BotaoAnimacoes />
      <main id="conteudo">
        <Jornada />
        <Numeros />
        <Diferenciais />
        <ComoFunciona />
        <Depoimentos />
        <Contato />
        <Duvidas />
        <ChamadaFinal />
      </main>
      <Rodape />
      <Palco />
    </>
  );
}
