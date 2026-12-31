import type { Request, Response } from "express";
import type { StatisticsModel } from "../models/statistics-model";
import * as service from "../services/players-services";
import { badRequest, Messages } from "../utils/htttp-helper";

// Valida e converte o parâmetro :id para um inteiro positivo estritamente numérico
const parsePositiveIntId = (rawId: string): number | null => {
  if (!/^\d+$/.test(rawId)) {
    return null;
  }

  const id = Number(rawId);

  if (!Number.isSafeInteger(id) || id <= 0) {
    return null;
  }

  return id;
};

export const getPlayers = async (req: Request, res: Response) => {
  // Chama o serviço responsável por listar os jogadores
  const httpResponse = await service.getPlayersService();

  // Envia a resposta HTTP com o status e o corpo retornados pelo serviço
  res.status(httpResponse.statusCode).json(httpResponse.body);
};

export const getPlayerById = async (
  req: Request<{ id: string }>,
  res: Response
) => {
  // Converte e valida o ID recebido nos parâmetros da rota
  const id = parsePositiveIntId(req.params.id);

  if (id === null) {
    const response = await badRequest(Messages.INVALID_ID);
    return res
      .status(response.statusCode)
      .json({ message: response.body.message });
  }

  const httpResponse = await service.getPlayerByIdService(id);
  res.status(httpResponse.statusCode).json(httpResponse.body);
};

export const postPlayer = async (req: Request, res: Response) => {
  // Extrai os dados do jogador do corpo da requisição
  const bodyValue = req.body;

  // Chama o serviço responsável por criar um novo jogador
  const httpResponse = await service.createPlayerService(bodyValue);

  return res.status(httpResponse.statusCode).json(httpResponse.body);
};

export const deletePlayerById = async (
  req: Request<{ id: string }>,
  res: Response
) => {
  // Converte e valida o ID recebido nos parâmetros da rota
  const id = parsePositiveIntId(req.params.id);

  if (id === null) {
    const response = await badRequest(Messages.INVALID_ID);
    return res
      .status(response.statusCode)
      .json({ message: response.body.message });
  }

  const httpResponse = await service.deletePlayerByIdService(id);
  res.status(httpResponse.statusCode).json(httpResponse.body);
};

export const updatePlayerById = async (
  req: Request<{ id: string }>,
  res: Response
) => {
  // Converte e valida o ID recebido nos parâmetros da rota
  const id = parsePositiveIntId(req.params.id);
  const bodyValue: StatisticsModel = req.body;

  if (id === null) {
    const response = await badRequest(Messages.INVALID_ID);
    return res
      .status(response.statusCode)
      .json({ message: response.body.message });
  }

  const httpResponse = await service.updatePlayerByIdService(id, bodyValue);
  res.status(httpResponse.statusCode).json(httpResponse.body);
};
