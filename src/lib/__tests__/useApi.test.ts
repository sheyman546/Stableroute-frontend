import { renderHook, waitFor } from "@testing-library/react";
import { useApi } from "../useApi";
import * as apiClient from "../apiClient";

jest.mock("../apiClient");
const mockedApiGet = apiClient.apiGet as jest.MockedFunction<typeof apiClient.apiGet>;

describe("useApi", () => {
  afterEach(() => jest.resetAllMocks());

  it("starts in loading state", () => {
    mockedApiGet.mockReturnValue(new Promise(() => {})); // never resolves
    const { result } = renderHook(() => useApi("/test"));
    expect(result.current.status).toBe("loading");
  });

  it("transitions to ok state on success", async () => {
    const data = { value: 42 };
    mockedApiGet.mockResolvedValue(data);
    const { result } = renderHook(() => useApi<typeof data>("/test"));
    await waitFor(() => expect(result.current.status).toBe("ok"));
    expect((result.current as { status: "ok"; data: typeof data }).data).toEqual(data);
  });

  it("transitions to error state on failure", async () => {
    mockedApiGet.mockRejectedValue(new Error("network failure"));
    const { result } = renderHook(() => useApi("/test"));
    await waitFor(() => expect(result.current.status).toBe("error"));
    expect((result.current as { status: "error"; error: string }).error).toBe("network failure");
  });

  it("stays in loading state and does not call apiGet when path is null", () => {
    const { result } = renderHook(() => useApi(null));
    expect(mockedApiGet).not.toHaveBeenCalled();
    expect(result.current.status).toBe("loading");
  });
});
