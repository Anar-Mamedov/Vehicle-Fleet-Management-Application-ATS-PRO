import React from "react";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { FormProvider, useForm } from "react-hook-form";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import DorseMultiSelectbox from "../DorseMultiSelectbox";
import http from "../../../api/http";

vi.mock("../../../api/http", () => ({ default: { get: vi.fn() } }));

const DORSE_1 = "34 DRS 001";
const DORSE_2 = "34 DRS 002";

beforeAll(() => {
  // Seçim etiketleri alana sığdığı kadar gösterilir; jsdom'da ölçü 0 olduğundan alana genişlik verilir
  vi.spyOn(Element.prototype, "clientWidth", "get").mockReturnValue(600);
  vi.spyOn(Element.prototype, "clientHeight", "get").mockReturnValue(30);
  Object.defineProperty(window, "matchMedia", {
    writable: true,
    value: vi.fn().mockImplementation((query) => ({
      matches: false,
      media: query,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    })),
  });
});

const renderSelect = (defaultValues) => {
  const onSubmit = vi.fn();

  const TestForm = () => {
    const methods = useForm({ defaultValues });
    return (
      <FormProvider {...methods}>
        <form onSubmit={methods.handleSubmit((values) => onSubmit(values))}>
          <DorseMultiSelectbox name1="dorse" />
          <button type="submit">save</button>
        </form>
      </FormProvider>
    );
  };

  render(<TestForm />);
  return { onSubmit };
};

const kaydet = async (onSubmit) => {
  fireEvent.click(screen.getByRole("button", { name: "save" }));
  await waitFor(() => expect(onSubmit).toHaveBeenCalledOnce());
  return onSubmit.mock.calls[0][0];
};

describe("DorseMultiSelectbox", () => {
  beforeEach(() => {
    http.get.mockResolvedValue({
      data: [
        { aracId: 15, plaka: DORSE_1 },
        { aracId: 16, plaka: DORSE_2 },
      ],
    });
  });

  afterEach(() => cleanup());

  it("yalnızca dorseleri ister, seçilenlerin plaka ve id'lerini aynı sırada tutar", async () => {
    const { onSubmit } = renderSelect({ dorse: [], dorseID: [] });

    fireEvent.mouseDown(screen.getByRole("combobox"));
    fireEvent.click(await screen.findByText(DORSE_2));
    fireEvent.click(await screen.findByText(DORSE_1));

    expect(http.get).toHaveBeenCalledWith("/Vehicle/GetVehiclePlates?isForDependentEntity=true");
    expect(await kaydet(onSubmit)).toEqual({ dorse: [DORSE_2, DORSE_1], dorseID: [16, 15] });
  });

  it("kayıtlı seçimleri liste yüklenmeden plakalarıyla gösterir", async () => {
    renderSelect({ dorse: [DORSE_1, DORSE_2], dorseID: [15, 16] });

    expect(await screen.findByText(DORSE_1)).toBeInTheDocument();
    expect(screen.getByText(DORSE_2)).toBeInTheDocument();
    expect(http.get).not.toHaveBeenCalled();
  });

  it("seçimler temizlenince boş dizi kalır", async () => {
    const { onSubmit } = renderSelect({ dorse: [DORSE_1], dorseID: [15] });

    fireEvent.mouseDown(document.querySelector(".ant-select-clear"));

    expect(await kaydet(onSubmit)).toEqual({ dorse: [], dorseID: [] });
  });
});
