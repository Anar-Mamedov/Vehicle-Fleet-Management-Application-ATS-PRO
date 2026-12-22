import styled from "styled-components";
import { Button } from "antd";
import { RENKLER } from "./aracKartiTemasi";

const MOBIL = "(max-width: 767.98px)";

// Başlık butonlarının renkleri: [normal, üzerine gelince]
const BASLIK_BUTON_RENKLERI = {
  mor: ["#7c3aed", "#6d28d9"],
  lacivert: ["#4338ca", "#3730a3"],
  koyu: ["#0f172a", "#1e293b"],
};

// Pencerenin kendi iç boşluğuyla birlikte geniş ekranda tasarımdaki 32px kenar boşluğunu verir
export const KartSayfasi = styled.div`
  display: flex;
  flex-direction: column;
  gap: 24px;
  padding: 8px;
  color: ${RENKLER.slate800};

  @media ${MOBIL} {
    padding: 0;
  }
`;

// Başlık satırı ve başlık metni, uygulamadaki diğer pencere başlıklarıyla aynıdır
// (src/styles/components/antd.css > .ant-modal-title, telefonda responsive.css'teki 18px).
export const KartBasligi = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 16px;
  padding-bottom: 10px;
  border-bottom: 1px solid rgba(0, 0, 0, 0.14);
`;

export const KartBaslikMetni = styled.h1`
  margin: 0;
  font-size: 24px;
  line-height: 1.5;
  font-weight: 400;
  color: var(--primary);

  @media ${MOBIL} {
    font-size: 18px;
  }
`;

export const BaslikButonlari = styled.div`
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
`;

export const BaslikButonu = styled(Button)`
  &&& {
    height: 40px;
    padding: 0 16px;
    border: none;
    border-radius: 8px;
    font-size: 13px;
    font-weight: 500;
    color: #fff;
    background: ${({ $ton }) => BASLIK_BUTON_RENKLERI[$ton][0]};
    box-shadow: 0 1px 2px rgba(15, 23, 42, 0.08);
  }

  &&&:not(:disabled):hover {
    color: #fff;
    background: ${({ $ton }) => BASLIK_BUTON_RENKLERI[$ton][1]};
  }

  &&&:disabled {
    color: #fff;
    opacity: 0.5;
  }
`;

export const UstKart = styled.section`
  padding: 24px;
  border: 1px solid ${RENKLER.slate200};
  border-radius: 16px;
  background: #fff;
  box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04);

  @media ${MOBIL} {
    padding: 16px;
  }
`;

export const UstKartIzgarasi = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 24px;

  @media (min-width: 992px) {
    grid-template-columns: 340px minmax(0, 1fr);
  }
`;

export const FotografSutunu = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
  align-self: start;
  min-width: 0;
`;

// ProfilePhoto slaytları 210px; 1px kenarlıkla birlikte kutu 212px olur
export const FotografKutusu = styled.div`
  height: 212px;
  overflow: hidden;
  border: 1px solid ${RENKLER.slate200};
  border-radius: 12px;
  background: #fff;
`;

export const BosFotograf = styled.img`
  display: block;
  width: 100%;
  height: 100%;
  object-fit: contain;
`;

export const DurumSeridi = styled.div`
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px 12px;
  padding: 8px 12px;
  border: 1px solid ${RENKLER.slate200};
  border-radius: 8px;
  background: #fff;
  font-size: 12px;
  color: ${RENKLER.slate700};
`;

export const DurumOgesi = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
  max-width: 100%;
  padding: 0;
  border: none;
  background: none;
  font: inherit;
  font-weight: 500;
  color: inherit;
  cursor: pointer;

  span:last-child {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  &:hover {
    color: ${RENKLER.slate900};
    text-decoration: underline;
  }

  &:focus-visible {
    outline: 2px solid ${RENKLER.mavi};
    outline-offset: 2px;
    border-radius: 4px;
  }
`;

export const DurumNoktasi = styled.span`
  display: inline-block;
  flex-shrink: 0;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: ${({ $renk }) => $renk};
`;

export const DurumAyraci = styled.span`
  flex-shrink: 0;
  width: 1px;
  height: 12px;
  background: ${RENKLER.slate200};
`;

// Alan ızgarası: telefonda tek, küçük ekranda en fazla iki, geniş ekranda $sutun kadar sütun
export const AlanIzgarasi = styled.div`
  display: grid;
  align-content: start;
  grid-template-columns: minmax(0, 1fr);
  gap: 16px;

  @media (min-width: 576px) {
    grid-template-columns: repeat(${({ $sutun = 3 }) => Math.min($sutun, 2)}, minmax(0, 1fr));
  }

  @media (min-width: 992px) {
    grid-template-columns: repeat(${({ $sutun = 3 }) => $sutun}, minmax(0, 1fr));
  }
`;

export const AlanKutusu = styled.div`
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
`;

export const AlanEtiketSatiri = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  min-height: 18px;
`;

export const AlanEtiketi = styled.label`
  font-size: 12px;
  font-weight: 500;
  color: ${RENKLER.slate600};
`;

export const ZorunluIsareti = styled.span`
  margin-left: 2px;
  color: ${RENKLER.kirmizi};
`;

export const AlanEki = styled.span`
  flex-shrink: 0;
  font-size: 11px;
  font-weight: 500;
  color: ${RENKLER.mavi};
`;

// Bölüm kartları: telefonda tek, tablette iki, geniş ekranda üç sütun
export const BolumIzgarasi = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 16px;

  @media (min-width: 768px) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  @media (min-width: 1200px) {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
`;

export const BolumKarti = styled.section`
  min-width: 0;
  padding: 24px;
  border: 1px solid ${RENKLER.slate200};
  border-radius: 16px;
  background: #fff;
  box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04);

  @media (min-width: 768px) {
    grid-column: span ${({ $genislik = 1 }) => Math.min($genislik, 2)};
  }

  @media (min-width: 1200px) {
    grid-column: span ${({ $genislik = 1 }) => $genislik};
  }

  @media ${MOBIL} {
    padding: 16px;
  }
`;

export const BolumBasligi = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 16px;
`;

export const BolumBaslikSol = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
`;

export const BolumIkonu = styled.span`
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: 28px;
  height: 28px;
  border-radius: 6px;
  background: ${RENKLER.turuncuAcik};
  color: ${RENKLER.turuncu};
  font-size: 16px;
`;

export const BolumBaslikMetni = styled.h3`
  margin: 0;
  font-size: 15px;
  font-weight: 500;
  color: ${RENKLER.turuncu};
`;

export const TarihListesi = styled.ul`
  margin: 0;
  padding: 0;
  list-style: none;

  > li + li {
    border-top: 1px solid ${RENKLER.slate100};
  }
`;

// Geniş ekranda beş tarih satırı, yanındaki kartların üç alan satırıyla aynı yükseklikte durur
export const TarihSatiri = styled.li`
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 4px 0;

  @media ${MOBIL} {
    padding: 10px 0;
  }

  &:first-child {
    padding-top: 0;
  }

  &:last-child {
    padding-bottom: 0;
  }
`;

// Dar kartta rozet etiketin altına geçer; ikisi birlikte 36px'lik tarih alanını aşmaz, satır uzamaz
export const TarihBilgisi = styled.div`
  display: flex;
  flex: 1;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0 8px;
  min-width: 0;

  @media ${MOBIL} {
    row-gap: 4px;
  }
`;

export const TarihEtiketi = styled.span`
  font-size: 13px;
  line-height: 18px;
  color: ${RENKLER.slate700};
`;

export const TarihGirisi = styled.div`
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
  gap: 4px;
  width: 140px;
`;

export const GunRozeti = styled.span`
  padding: 1px 8px;
  border-radius: 6px;
  background: ${({ $zemin }) => $zemin};
  color: ${({ $renk }) => $renk};
  font-size: 11px;
  font-weight: 500;
  line-height: 16px;
  white-space: nowrap;
`;

export const SekmeEtiketMetni = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 8px;
`;

export const SayiRozeti = styled.span`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 20px;
  height: 20px;
  padding: 0 6px;
  border-radius: 999px;
  background: ${RENKLER.slate100};
  color: ${RENKLER.slate500};
  font-size: 11px;
  font-weight: 500;
`;

export const KucukDeger = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  color: ${RENKLER.slate600};

  strong {
    font-weight: 500;
    color: ${RENKLER.mavi};
  }
`;

export const UyariSatiri = styled.label`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  font-size: 13px;
  color: ${RENKLER.slate700};
`;

export const DetayButonu = styled(Button)`
  &&& {
    height: 36px;
    padding: 0 16px;
    border: none;
    border-radius: 8px;
    background: #0f766e;
    color: #fff;
    font-size: 13px;
    font-weight: 500;
    box-shadow: 0 1px 2px rgba(15, 23, 42, 0.08);
  }

  &&&:not(:disabled):hover {
    background: #115e59;
    color: #fff;
  }
`;
