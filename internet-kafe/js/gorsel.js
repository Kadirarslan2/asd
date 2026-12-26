// Ürün ve uygulama görselleri
export const ITEMG = Object.fromEntries(['cay', 'kola', 'cips', 'ayran', 'tost', 'kahve', 'kek', 'soda', 'burger', 'cburger', 'patates', 'pizza', 'sosisli', 'durum', 'nugget', 'waffle', 'limonata', 'buzlu', 'meyve', 'milkshake', 'sahlep', 'cikol', 'kuruy', 'su', 'enerji', 'cayp'].map(k => [k, `assets/cizim/u_${k}.webp`]));
// ambalajlı ürünlerin fotoğrafı raftaki modelden çekildi, etiketi birebir aynı
for (const k of ['kola', 'ayran', 'cips', 'su', 'cayp', 'soda', 'enerji', 'cikol', 'kuruy', 'kek', 'buzlu']) ITEMG[k] = `assets/cizim/r_${k}.webp`;
