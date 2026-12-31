// Define a interface PlayerModel, que representa a estrutura de um jogador na aplicação (id, nome, clube, nacionalidade, posição e estatísticas).
export interface PlayerModel {
  id: number;
  name: string;
  club: string;
  nationality: string;
  position: string;
  statistics: {
    Overall: number;
    Pace: number;
    Shooting: number;
    Passing: number;
    Dribbling: number;
    Physical: number;
  }
};
