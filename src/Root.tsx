import { Composition } from "remotion";
import ForaDeJogoRevelacao, { meta as foraDeJogoMeta } from "./videos/fora-de-jogo-revelacao";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition id="fora-de-jogo-revelacao" component={ForaDeJogoRevelacao} {...foraDeJogoMeta} />
    </>
  );
};
