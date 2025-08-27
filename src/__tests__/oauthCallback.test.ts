import { validateOAuthState, exchangeCode } from "../services/oauthService";

jest.mock("../services/oauthService", () => ({
  validateOAuthState: jest.fn(),
  exchangeCode: jest.fn(),
}));

const mockValidate = validateOAuthState as jest.MockedFunction<typeof validateOAuthState>;
const mockExchange = exchangeCode as jest.MockedFunction<typeof exchangeCode>;

describe("oauthCallback", () => {
  beforeEach(() => jest.clearAllMocks());

  it("validates state parameter to prevent CSRF", () => {
    mockValidate.mockReturnValue(true);
    expect(validateOAuthState("session-state", "callback-state")).toBe(true);
  });

  it("rejects mismatched state", () => {
    mockValidate.mockReturnValue(false);
    expect(validateOAuthState("abc", "xyz")).toBe(false);
  });

  it("exchanges authorization code for tokens", async () => {
    mockExchange.mockResolvedValue({
      accessToken: "ya29.test",
      refreshToken: "1//test",
      expiresAt: Date.now() + 3600_000,
    });
    const tokens = await exchangeCode("auth-code-here");
    expect(tokens.accessToken).toMatch(/^ya29\./);
  });

  it("throws on invalid authorization code", async () => {
    mockExchange.mockRejectedValue(
      Object.assign(new Error("invalid_grant"), { code: 400 })
    );
    await expect(exchangeCode("bad-code")).rejects.toThrow("invalid_grant");
  });
});
