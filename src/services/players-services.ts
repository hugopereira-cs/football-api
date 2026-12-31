import type { PlayerModel } from "../models/player-model";
import type { StatisticsModel } from "../models/statistics-model";
import * as PlayerRepository from "../repositories/players-repository";
import * as HttpResponse from "../utils/htttp-helper";

const isNonEmptyString = (value: unknown): value is string =>
  typeof value === "string" && value.trim().length > 0;

const hasInvalidStatistics = (statistics: StatisticsModel): boolean => {
  if (!statistics || typeof statistics !== "object" || Array.isArray(statistics)) {
    return true;
  }

  const values = [
    statistics.Overall,
    statistics.Pace,
    statistics.Shooting,
    statistics.Passing,
    statistics.Dribbling,
    statistics.Physical,
  ];

  return values.some(
    (value) => !Number.isInteger(value) || value < 0 || value > 99
  );
};

const isValidPlayer = (player: PlayerModel): boolean => {
  if (!player || typeof player !== "object" || Array.isArray(player)) {
    return false;
  }

  return (
    Number.isSafeInteger(player.id) &&
    player.id > 0 &&
    isNonEmptyString(player.name) &&
    isNonEmptyString(player.club) &&
    isNonEmptyString(player.nationality) &&
    isNonEmptyString(player.position) &&
    !hasInvalidStatistics(player.statistics)
  );
};

export const getPlayersService = async () => {
  const data = await PlayerRepository.findAllPlayers();
  let response = null;

  if (data) {
    response = await HttpResponse.ok(data);
  } else {
    response = await HttpResponse.noContent();
  }
  return response;
};

export const getPlayerByIdService = async (id: number) => {
  // Busca o jogador no repositório de dados
  const data = await PlayerRepository.findPlayerById(id);
  let response = null;

  if (data) {
    response = await HttpResponse.ok(data);
  } else {
    response = await HttpResponse.notFound(
      HttpResponse.Messages.PLAYER_NOT_FOUND
    );
  }

  return response;
};

export const createPlayerService = async (player: PlayerModel) => {
  if (!isValidPlayer(player)) {
    return HttpResponse.badRequest(HttpResponse.Messages.INVALID_PLAYER);
  }

  const result = await PlayerRepository.insertPlayer(player);

  if (result === "id_exists") {
    return HttpResponse.badRequest(HttpResponse.Messages.ID_EXISTS);
  }

  if (result === "club_not_found") {
    return HttpResponse.badRequest(HttpResponse.Messages.CLUB_NOT_FOUND);
  }

  return HttpResponse.created(HttpResponse.Messages.PLAYER_CREATED);
};

export const deletePlayerByIdService = async (id: number) => {
  let response = null;
  const isDeleted = await PlayerRepository.deletePlayerById(id);

  if (isDeleted) {
    response = await HttpResponse.ok(HttpResponse.Messages.PLAYER_DELETED);
  } else {
    response = await HttpResponse.notFound(
      HttpResponse.Messages.PLAYER_NOT_FOUND
    );
  }

  return response;
};

export const updatePlayerByIdService = async (
  id: number,
  statistics: StatisticsModel
) => {
  if (hasInvalidStatistics(statistics)) {
    return HttpResponse.badRequest(HttpResponse.Messages.INVALID_PLAYER);
  }

  const player = await PlayerRepository.findPlayerById(id);

  if (!player) {
    return HttpResponse.notFound(HttpResponse.Messages.PLAYER_NOT_FOUND);
  }

  await PlayerRepository.findAndModifyPlayerById(id, statistics);

  return HttpResponse.ok(HttpResponse.Messages.PLAYER_UPDATED);
};
