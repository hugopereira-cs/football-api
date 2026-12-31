import request from "supertest";
import { beforeEach, describe, expect, it, vi } from "vitest";
import createApp from "../../src/app";
import type { PlayerModel } from "../../src/models/player-model";
import type { StatisticsModel } from "../../src/models/statistics-model";
import { Messages } from "../../src/utils/htttp-helper";

const mockQuery = vi.hoisted(() => vi.fn());

vi.mock("../../src/database/connection", () => ({
	default: {
		query: mockQuery,
	},
}));

const app = createApp();

const samplePlayerRow = {
	id: 1,
	name: "Lionel Messi",
	club: "Paris Saint-Germain",
	nationality: "Argentina",
	position: "Forward",
	overall: 93,
	pace: 85,
	shooting: 94,
	passing: 91,
	dribbling: 95,
	physical: 65,
};

const expectedPlayer: PlayerModel = {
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

const validNewPlayer: PlayerModel = {
	id: 100,
	name: "Example Player",
	club: "Real Madrid",
	nationality: "Brazil",
	position: "CM",
	statistics: {
		Overall: 80,
		Pace: 75,
		Shooting: 70,
		Passing: 85,
		Dribbling: 82,
		Physical: 78,
	},
};

const validStatistics: StatisticsModel = {
	Overall: 84,
	Pace: 78,
	Shooting: 73,
	Passing: 88,
	Dribbling: 85,
	Physical: 80,
};

describe("Players routes (/api/players)", () => {
	beforeEach(() => {
		mockQuery.mockReset();
	});

	describe("GET /api/players", () => {
		it("should return 200 and a list of mapped players", async () => {
			mockQuery.mockResolvedValueOnce({ rows: [samplePlayerRow] });

			const response = await request(app).get("/api/players");

			expect(response.status).toBe(200);
			expect(response.body).toEqual([expectedPlayer]);
			expect(mockQuery).toHaveBeenCalledTimes(1);
		});

		it("should return 200 and an empty array when there are no players", async () => {
			mockQuery.mockResolvedValueOnce({ rows: [] });

			const response = await request(app).get("/api/players");

			expect(response.status).toBe(200);
			expect(response.body).toEqual([]);
		});

		it("should return 500 when the database query fails", async () => {
			mockQuery.mockRejectedValueOnce(new Error("Database connection error"));

			const response = await request(app).get("/api/players");

			expect(response.status).toBe(500);
		});
	});

	describe("GET /api/players/:id", () => {
		it("should return 200 and the requested player when found", async () => {
			mockQuery.mockResolvedValueOnce({ rows: [samplePlayerRow] });

			const response = await request(app).get("/api/players/1");

			expect(response.status).toBe(200);
			expect(response.body).toEqual(expectedPlayer);
			expect(mockQuery).toHaveBeenCalledWith(expect.any(String), [1]);
		});

		it("should return 404 when the player does not exist", async () => {
			mockQuery.mockResolvedValueOnce({ rows: [] });

			const response = await request(app).get("/api/players/999");

			expect(response.status).toBe(404);
			expect(response.body).toEqual({ message: Messages.PLAYER_NOT_FOUND });
		});

		it.each(["abc", "0", "-5", "1.5", "1abc"])(
			"should return 400 when ID '%s' is invalid",
			async (invalidId) => {
				const response = await request(app).get(`/api/players/${invalidId}`);

				expect(response.status).toBe(400);
				expect(response.body).toEqual({ message: Messages.INVALID_ID });
				expect(mockQuery).not.toHaveBeenCalled();
			},
		);
	});

	describe("POST /api/players", () => {
		it("should return 201 when creating a valid player", async () => {
			mockQuery
				.mockResolvedValueOnce({ rows: [{ id: 1 }] })
				.mockResolvedValueOnce({ rowCount: 1, rows: [{ id: 100 }] });

			const response = await request(app)
				.post("/api/players")
				.send(validNewPlayer);

			expect(response.status).toBe(201);
			expect(response.body).toEqual({ message: Messages.PLAYER_CREATED });
			expect(mockQuery).toHaveBeenCalledTimes(2);
			expect(mockQuery).toHaveBeenNthCalledWith(1, expect.any(String), [
				"Real Madrid",
			]);
			expect(mockQuery).toHaveBeenNthCalledWith(2, expect.any(String), [
				100,
				"Example Player",
				1,
				"Brazil",
				"CM",
				80,
				75,
				70,
				85,
				82,
				78,
			]);
		});

		it("should accept boundary statistics values of 0 and 99", async () => {
			mockQuery
				.mockResolvedValueOnce({ rows: [{ id: 1 }] })
				.mockResolvedValueOnce({ rowCount: 1, rows: [{ id: 101 }] });

			const response = await request(app)
				.post("/api/players")
				.send({
					...validNewPlayer,
					id: 101,
					statistics: {
						Overall: 0,
						Pace: 99,
						Shooting: 0,
						Passing: 99,
						Dribbling: 0,
						Physical: 99,
					},
				});

			expect(response.status).toBe(201);
			expect(response.body).toEqual({ message: Messages.PLAYER_CREATED });
		});

		it("should return 400 when request body is empty", async () => {
			const response = await request(app).post("/api/players").send({});

			expect(response.status).toBe(400);
			expect(response.body).toEqual({ message: Messages.INVALID_PLAYER });
			expect(mockQuery).not.toHaveBeenCalled();
		});

		it.each([
			{
				label: "missing name",
				payload: { ...validNewPlayer, name: undefined },
			},
			{
				label: "blank name",
				payload: { ...validNewPlayer, name: "   " },
			},
			{
				label: "missing club",
				payload: { ...validNewPlayer, club: undefined },
			},
			{
				label: "missing nationality",
				payload: { ...validNewPlayer, nationality: "" },
			},
			{
				label: "missing position",
				payload: { ...validNewPlayer, position: undefined },
			},
			{
				label: "non-positive id",
				payload: { ...validNewPlayer, id: 0 },
			},
			{
				label: "negative id",
				payload: { ...validNewPlayer, id: -10 },
			},
			{
				label: "float id",
				payload: { ...validNewPlayer, id: 10.5 },
			},
			{
				label: "missing statistics object",
				payload: { ...validNewPlayer, statistics: undefined },
			},
			{
				label: "statistic below 0",
				payload: {
					...validNewPlayer,
					statistics: { ...validNewPlayer.statistics, Pace: -1 },
				},
			},
			{
				label: "statistic above 99",
				payload: {
					...validNewPlayer,
					statistics: { ...validNewPlayer.statistics, Overall: 100 },
				},
			},
			{
				label: "non-integer statistic",
				payload: {
					...validNewPlayer,
					statistics: { ...validNewPlayer.statistics, Shooting: 75.5 },
				},
			},
			{
				label: "missing statistic field",
				payload: {
					...validNewPlayer,
					statistics: {
						Overall: 80,
						Pace: 75,
						Shooting: 70,
						Passing: 85,
						Dribbling: 82,
					},
				},
			},
		])(
			"should return 400 when player data is invalid ($label)",
			async ({ payload }) => {
				const response = await request(app).post("/api/players").send(payload);

				expect(response.status).toBe(400);
				expect(response.body).toEqual({ message: Messages.INVALID_PLAYER });
				expect(mockQuery).not.toHaveBeenCalled();
			},
		);

		it("should return 400 when the club does not exist", async () => {
			mockQuery.mockResolvedValueOnce({ rows: [] });

			const response = await request(app)
				.post("/api/players")
				.send({ ...validNewPlayer, club: "Unknown FC" });

			expect(response.status).toBe(400);
			expect(response.body).toEqual({ message: Messages.CLUB_NOT_FOUND });
			expect(mockQuery).toHaveBeenCalledTimes(1);
		});

		it("should return 400 when the player ID already exists", async () => {
			mockQuery
				.mockResolvedValueOnce({ rows: [{ id: 1 }] })
				.mockResolvedValueOnce({ rowCount: 0, rows: [] });

			const response = await request(app)
				.post("/api/players")
				.send(validNewPlayer);

			expect(response.status).toBe(400);
			expect(response.body).toEqual({ message: Messages.ID_EXISTS });
			expect(mockQuery).toHaveBeenCalledTimes(2);
		});
	});

	describe("PATCH /api/players/:id", () => {
		it("should return 200 when updating a player with valid statistics", async () => {
			mockQuery
				.mockResolvedValueOnce({ rows: [samplePlayerRow] })
				.mockResolvedValueOnce({
					rows: [
						{
							...samplePlayerRow,
							overall: validStatistics.Overall,
							pace: validStatistics.Pace,
							shooting: validStatistics.Shooting,
							passing: validStatistics.Passing,
							dribbling: validStatistics.Dribbling,
							physical: validStatistics.Physical,
						},
					],
				});

			const response = await request(app)
				.patch("/api/players/1")
				.send(validStatistics);

			expect(response.status).toBe(200);
			expect(response.body).toBe(Messages.PLAYER_UPDATED);
			expect(mockQuery).toHaveBeenCalledTimes(2);
			expect(mockQuery).toHaveBeenNthCalledWith(2, expect.any(String), [
				validStatistics.Overall,
				validStatistics.Pace,
				validStatistics.Shooting,
				validStatistics.Passing,
				validStatistics.Dribbling,
				validStatistics.Physical,
				1,
			]);
		});

		it("should accept boundary statistics values of 0 and 99 on update", async () => {
			const boundaryStats: StatisticsModel = {
				Overall: 0,
				Pace: 99,
				Shooting: 0,
				Passing: 99,
				Dribbling: 0,
				Physical: 99,
			};

			mockQuery
				.mockResolvedValueOnce({ rows: [samplePlayerRow] })
				.mockResolvedValueOnce({ rows: [samplePlayerRow] });

			const response = await request(app)
				.patch("/api/players/1")
				.send(boundaryStats);

			expect(response.status).toBe(200);
			expect(response.body).toBe(Messages.PLAYER_UPDATED);
		});

		it.each(["abc", "0", "-1", "2.5", "2abc"])(
			"should return 400 when ID '%s' is invalid",
			async (invalidId) => {
				const response = await request(app)
					.patch(`/api/players/${invalidId}`)
					.send(validStatistics);

				expect(response.status).toBe(400);
				expect(response.body).toEqual({ message: Messages.INVALID_ID });
				expect(mockQuery).not.toHaveBeenCalled();
			},
		);

		it.each([
			{ label: "empty body", payload: {} },
			{
				label: "negative statistic",
				payload: { ...validStatistics, Pace: -1 },
			},
			{
				label: "statistic greater than 99",
				payload: { ...validStatistics, Dribbling: 100 },
			},
			{
				label: "non-integer statistic",
				payload: { ...validStatistics, Passing: 88.2 },
			},
			{
				label: "missing statistic field",
				payload: {
					Overall: 84,
					Pace: 78,
					Shooting: 73,
					Passing: 88,
					Dribbling: 85,
				},
			},
		])(
			"should return 400 when statistics are invalid ($label)",
			async ({ payload }) => {
				const response = await request(app)
					.patch("/api/players/1")
					.send(payload);

				expect(response.status).toBe(400);
				expect(response.body).toEqual({ message: Messages.INVALID_PLAYER });
				expect(mockQuery).not.toHaveBeenCalled();
			},
		);

		it("should return 404 when the player does not exist", async () => {
			mockQuery.mockResolvedValueOnce({ rows: [] });

			const response = await request(app)
				.patch("/api/players/999")
				.send(validStatistics);

			expect(response.status).toBe(404);
			expect(response.body).toEqual({ message: Messages.PLAYER_NOT_FOUND });
			expect(mockQuery).toHaveBeenCalledTimes(1);
		});
	});

	describe("DELETE /api/players/:id", () => {
		it("should return 200 when the player is deleted", async () => {
			mockQuery.mockResolvedValueOnce({ rowCount: 1, rows: [{ id: 1 }] });

			const response = await request(app).delete("/api/players/1");

			expect(response.status).toBe(200);
			expect(response.body).toBe(Messages.PLAYER_DELETED);
			expect(mockQuery).toHaveBeenCalledWith(expect.any(String), [1]);
		});

		it("should return 404 when the player does not exist", async () => {
			mockQuery.mockResolvedValueOnce({ rowCount: 0, rows: [] });

			const response = await request(app).delete("/api/players/999");

			expect(response.status).toBe(404);
			expect(response.body).toEqual({ message: Messages.PLAYER_NOT_FOUND });
		});

		it.each(["abc", "0", "-4", "1.5", "1abc"])(
			"should return 400 when ID '%s' is invalid",
			async (invalidId) => {
				const response = await request(app).delete(`/api/players/${invalidId}`);

				expect(response.status).toBe(400);
				expect(response.body).toEqual({ message: Messages.INVALID_ID });
				expect(mockQuery).not.toHaveBeenCalled();
			},
		);
	});

	describe("Unknown routes", () => {
		it("should return 404 for a non-existent endpoint", async () => {
			const response = await request(app).get("/api/non-existent");

			expect(response.status).toBe(404);
		});
	});
});
