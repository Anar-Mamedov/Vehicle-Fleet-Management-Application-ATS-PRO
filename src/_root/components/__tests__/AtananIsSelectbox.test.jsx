import React from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { FormProvider, useForm } from "react-hook-form";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import AtananIsSelectbox from "../AtananIsSelectbox";
import { GetServiceWorkCardsByServiceIdService } from "../../../api/services/isEmri/services";

vi.mock("../../../api/services/isEmri/services", async (importOriginal) => ({
  ...(await importOriginal()),
  GetServiceWorkCardsByServiceIdService: vi.fn(),
}));

let form;
const Sarmal = () => {
  form = useForm({ defaultValues: { ilgiliIs: null, ilgiliIsID: null } });
  return (
    <FormProvider {...form}>
      <AtananIsSelectbox name1="ilgiliIs" isEmriId={7} />
    </FormProvider>
  );
};

const secenek = (etiket) => screen.findByText(etiket, { selector: ".ant-select-item-option-content span" });

describe("AtananIsSelectbox", () => {
  beforeEach(() => {
    GetServiceWorkCardsByServiceIdService.mockResolvedValue({
      data: [
        { siraNo: 42, isTanim: "BALATA DEĞİŞİMİ", durum: 2 },
        { siraNo: 43, isTanim: "YAĞ DEĞİŞİMİ", durum: 13 },
      ],
    });
    render(<Sarmal />);
    fireEvent.mouseDown(screen.getByRole("combobox"));
  });

  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it("iptal edilen iş listede görünür ama seçilemez", async () => {
    const iptalEdilen = await secenek("YAĞ DEĞİŞİMİ");
    expect(iptalEdilen.closest(".ant-select-item-option-disabled")).not.toBeNull();

    fireEvent.click(iptalEdilen);
    expect(form.getValues("ilgiliIsID")).toBeNull();
  });

  it("iptal edilmemiş iş seçilebilir", async () => {
    fireEvent.click(await secenek("BALATA DEĞİŞİMİ"));
    expect(form.getValues("ilgiliIsID")).toBe(42);
    expect(form.getValues("ilgiliIs")).toBe("BALATA DEĞİŞİMİ");
  });
});
