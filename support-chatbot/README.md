# Destek Botu (support-chatbot)

Yardım merkezi makalelerinden cevap veren, Claude tabanlı destek sohbet botu.

- **Model:** `claude-opus-5-5`, akışlı (streaming) cevap
- **Kaynak:** `docs/` klasöründeki Markdown makaleler; bot yalnızca bunlardan cevap verir ve kullandığı makaleleri `[makale-id]` olarak gösterir
- **Bilmediğinde:** uydurmaz, kullanıcıyı `SUPPORT_CONTACT` adresine yönlendirir

## Kurulum

```bash
cd support-chatbot
npm install
ant auth login        # veya: cp .env.example .env ve ANTHROPIC_API_KEY'i doldur
npm run dev           # http://localhost:3000
```

`.env` kullanıyorsan: `node --env-file=.env --import tsx src/server.ts`

## Kendi makalelerini ekleme

`docs/` altına her makale için bir `.md` dosyası koy:

```markdown
---
title: Makalenin başlığı
---
Makale içeriği...
```

Dosya adı makalenin kimliği olur (ör. `iade-politikasi.md` → `[iade-politikasi]`). Sunucuyu yeniden başlatınca yüklenir.

## Yapı

| Dosya | Görev |
|---|---|
| `src/docs.ts` | `docs/` klasörünü okur |
| `src/chat.ts` | Sistem talimatı ve Claude çağrısı (akış, önbellek, refusal yedeği) |
| `src/server.ts` | Express: `POST /api/chat` (SSE), `GET /api/articles/:id`, statik arayüz |
| `public/index.html` | Sohbet arayüzü |

## Notlar

- Tüm makaleler önbelleğe alınan (prompt caching) sistem talimatına konur. Birkaç yüz makaleye kadar bu en basit ve doğru yöntemdir; çok daha büyük bir arşivde arama/vektör tabanlı makale seçimine geçmek gerekir.
- `fallbacks: "default"` açık: güvenlik sınıflandırıcısı bir isteği reddederse Anthropic aynı isteği önerilen başka bir modelde sunucu tarafında yeniden dener.
- `effort: "low"` sohbet için hızlı ve ucuzdur; cevaplar yüzeysel kalırsa `medium` yap.
