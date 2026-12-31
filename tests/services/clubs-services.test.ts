import { beforeEach, describe, expect, it, vi } from "vitest";
import type { ClubModel } from "../../src/models/club-model";
import * as ClubsRepository from "../../src/repositories/clubs-repository";
import { getClubService } from "../../src/services/clubs-services";
import { HttpStatus } from "../../src/utils/htttp-helper";

vi.mock("../../src/repositories/clubs-repository");

describe("Clubs services", () => {
	beforeEach(() => {
		vi.resetAllMocks();
	});

	it("should return 200 with clubs when repository returns data", async () => {
		const clubs: ClubModel[] = [
			{ id: 1, name: "Real Madrid", country: "Spain" },
		];
		vi.mocked(ClubsRepository.findAllClubs).mockResolvedValueOnce(clubs);

		const response = await getClubService();

		expect(response).toEqual({
			statusCode: HttpStatus.OK,
			body: clubs,
		});
	});

	it("should return 204 when repository returns no data", async () => {
		vi.mocked(ClubsRepository.findAllClubs).mockResolvedValueOnce(
			null as unknown as ClubModel[],
		);

		const response = await getClubService();

		expect(response).toEqual({
			statusCode: HttpStatus.NO_CONTENT,
			body: null,
		});
	});
});
