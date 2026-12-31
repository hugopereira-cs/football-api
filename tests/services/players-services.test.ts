import { beforeEach, describe, expect, it, vi } from "vitest";
import type { PlayerModel } from "../../src/models/player-model";
import type { StatisticsModel } from "../../src/models/statistics-model";
import * as PlayerRepository from "../../src/repositories/players-repository";
import {
	createPlayerService,
	deletePlayerByIdService,
	getPlayerByIdService,
	getPlayersService,
	updatePlayerByIdService,
} from "../../src/services/players-services";
import { HttpStatus, Messages } from "../../src/utils/htttp-helper";

vi.mock("../../src/repositories/players-repository");

const samplePlayer: PlayerModel = {
	id: 1,
	name: "Lionel Messi",
	club: "Paris Saint-Germain",
	nationality: "Argentina",
	position: "Forward",
	statistics: {
		Overall: 93,
		Pace: 85,
		Shooting: 94,
		Passing: 91,
		Dribbling: 95,
		Physical: 65,
	},
};

const validStatistics: StatisticsModel = {
	Overall: 90,
	Pace: 82,
	Shooting: 91,
	Passing: 92,
	Dribbling: 94,
	Physical: 68,
};

describe("Players services", () => {
	beforeEach(() => {
		vi.resetAllMocks();
	});

	describe("getPlayersService", () => {
		it("should return 200 with players when repository returns data", async () => {
			vi.mocked(PlayerRepository.findAllPlayers).mockResolvedValueOnce([
				samplePlayer,
			]);

			const response = await getPlayersService();

			expect(response).toEqual({
				statusCode: HttpStatus.OK,
				body: [samplePlayer],
			});
		});

		it("should return 204 when repository returns no data", async () => {
			vi.mocked(PlayerRepository.findAllPlayers).mockResolvedValueOnce(
				null as unknown as PlayerModel[],
			);

			const response = await getPlayersService();

			expect(response).toEqual({
				statusCode: HttpStatus.NO_CONTENT,
				body: null,
			});
		});
	});

	describe("getPlayerByIdService", () => {
		it("should return 200 with the player when found", async () => {
			vi.mocked(PlayerRepository.findPlayerById).mockResolvedValueOnce(
				samplePlayer,
			);

			const response = await getPlayerByIdService(1);

			expect(response).toEqual({
				statusCode: HttpStatus.OK,
				body: samplePlayer,
			});
		});

		it("should return 404 when the player is not found", async () => {
			vi.mocked(PlayerRepository.findPlayerById).mockResolvedValueOnce(
				undefined,
			);

			const response = await getPlayerByIdService(999);

			expect(response).toEqual({
				statusCode: HttpStatus.NOT_FOUND,
				body: { message: Messages.PLAYER_NOT_FOUND },
			});
		});
	});

	describe("createPlayerService", () => {
		it("should return 201 when player is created", async () => {
			vi.mocked(PlayerRepository.insertPlayer).mockResolvedValueOnce("created");

			const response = await createPlayerService(samplePlayer);

			expect(response).toEqual({
				statusCode: HttpStatus.CREATED,
				body: { message: Messages.PLAYER_CREATED },
			});
		});

		it("should return 400 when payload is null or an array", async () => {
			const nullResponse = await createPlayerService(
				null as unknown as PlayerModel,
			);
			const arrayResponse = await createPlayerService(
				[] as unknown as PlayerModel,
			);

			expect(nullResponse).toEqual({
				statusCode: HttpStatus.BAD_REQUEST,
				body: { message: Messages.INVALID_PLAYER },
			});
			expect(arrayResponse).toEqual({
				statusCode: HttpStatus.BAD_REQUEST,
				body: { message: Messages.INVALID_PLAYER },
			});
			expect(PlayerRepository.insertPlayer).not.toHaveBeenCalled();
		});

		it("should return 400 when repository reports duplicate ID", async () => {
			vi.mocked(PlayerRepository.insertPlayer).mockResolvedValueOnce(
				"id_exists",
			);

			const response = await createPlayerService(samplePlayer);

			expect(response).toEqual({
				statusCode: HttpStatus.BAD_REQUEST,
				body: { message: Messages.ID_EXISTS },
			});
		});

		it("should return 400 when repository reports club not found", async () => {
			vi.mocked(PlayerRepository.insertPlayer).mockResolvedValueOnce(
				"club_not_found",
			);

			const response = await createPlayerService(samplePlayer);

			expect(response).toEqual({
				statusCode: HttpStatus.BAD_REQUEST,
				body: { message: Messages.CLUB_NOT_FOUND },
			});
		});
	});

	describe("updatePlayerByIdService", () => {
		it("should return 200 when statistics are valid and player exists", async () => {
			vi.mocked(PlayerRepository.findPlayerById).mockResolvedValueOnce(
				samplePlayer,
			);
			vi.mocked(PlayerRepository.findAndModifyPlayerById).mockResolvedValueOnce(
				samplePlayer,
			);

			const response = await updatePlayerByIdService(1, validStatistics);

			expect(response).toEqual({
				statusCode: HttpStatus.OK,
				body: Messages.PLAYER_UPDATED,
			});
			expect(PlayerRepository.findAndModifyPlayerById).toHaveBeenCalledWith(
				1,
				validStatistics,
			);
		});

		it("should return 400 when statistics payload is null or an array", async () => {
			const nullResponse = await updatePlayerByIdService(
				1,
				null as unknown as StatisticsModel,
			);
			const arrayResponse = await updatePlayerByIdService(
				1,
				[] as unknown as StatisticsModel,
			);

			expect(nullResponse).toEqual({
				statusCode: HttpStatus.BAD_REQUEST,
				body: { message: Messages.INVALID_PLAYER },
			});
			expect(arrayResponse).toEqual({
				statusCode: HttpStatus.BAD_REQUEST,
				body: { message: Messages.INVALID_PLAYER },
			});
			expect(PlayerRepository.findPlayerById).not.toHaveBeenCalled();
		});

		it("should return 404 and skip update when player does not exist", async () => {
			vi.mocked(PlayerRepository.findPlayerById).mockResolvedValueOnce(
				undefined,
			);

			const response = await updatePlayerByIdService(999, validStatistics);

			expect(response).toEqual({
				statusCode: HttpStatus.NOT_FOUND,
				body: { message: Messages.PLAYER_NOT_FOUND },
			});
			expect(PlayerRepository.findAndModifyPlayerById).not.toHaveBeenCalled();
		});
	});

	describe("deletePlayerByIdService", () => {
		it("should return 200 when player is deleted", async () => {
			vi.mocked(PlayerRepository.deletePlayerById).mockResolvedValueOnce(true);

			const response = await deletePlayerByIdService(1);

			expect(response).toEqual({
				statusCode: HttpStatus.OK,
				body: Messages.PLAYER_DELETED,
			});
		});

		it("should return 404 when player is not found", async () => {
			vi.mocked(PlayerRepository.deletePlayerById).mockResolvedValueOnce(false);

			const response = await deletePlayerByIdService(999);

			expect(response).toEqual({
				statusCode: HttpStatus.NOT_FOUND,
				body: { message: Messages.PLAYER_NOT_FOUND },
			});
		});
	});
});
