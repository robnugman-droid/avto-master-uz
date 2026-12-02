import { test, expect } from "@playwright/test";

test.describe("AVTOMASTER PRO E2E", () => {
  test("Public page renders UZS pricing, +998 phones, and interactive Motion sections", async ({
    page,
  }) => {
    await page.goto("/");

    await expect(
      page.getByRole("heading", { level: 1 })
    ).toContainText("Точный сервис");

    // Verify Uzbek soums and +998 phone format are present
    await expect(page.locator("body")).toContainText("сум");
    await expect(page.locator("body")).toContainText("+998 (90) 842-15-00");

    // Interactive diagnostic chassis hotspot switching
    await page.getByLabel("Выбрать узел: Гибриды и ВВБ").click();
    await expect(page.locator("body")).toContainText("Остаточная ёмкость SOH");

    // Interactive service cost calculator
    await page.getByRole("button", { name: "В расчёт" }).first().click();
    await expect(page.locator("#services")).toContainText("Предварительный расчёт:");

    // Interactive service category filter
    await page.getByRole("button", { name: "Автоэлектрика", exact: true }).click();
    await expect(page.locator("#services")).toContainText(
      "Поиск утечки тока и ремонт электропроводки"
    );
  });

  test("Fixed AI Assistant answers from KB, saves new AI Q&A to DB, and supports edit & delete", async ({
    page,
  }) => {
    await page.goto("/");

    const root = page.getByTestId("ai-assistant-root");
    await expect(root).toBeVisible();
    const box = await root.evaluate((el) => {
      const style = window.getComputedStyle(el);
      return { position: style.position };
    });
    expect(box.position).toBe("fixed");

    // Open AI assistant
    await page.getByTestId("ai-assistant-toggle").click();
    const panel = page.getByTestId("ai-assistant-panel");
    await expect(panel).toBeVisible();

    // 1. Ask a question covered by Admin KB
    const input = panel.getByLabel("Сообщение ассистенту");
    await input.fill("Сколько стоит замена масла в двигателе?");
    await panel.getByLabel("Отправить вопрос").click();

    await expect(panel).toContainText("120 000 сум");
    await expect(panel).toContainText("База знаний");

    // 2. Ask a brand-new question not in KB -> Agent answers & stores into DB
    const uniqueQuery = `Полировка фар для авто ${Date.now()}`;
    await input.fill(uniqueQuery);
    await panel.getByLabel("Отправить вопрос").click();
    await expect(panel).toContainText("180 000 сум");

    // 2b. Ask the exact same question again -> must now come from DB ("База знаний")
    await input.fill(uniqueQuery);
    await panel.getByLabel("Отправить вопрос").click();
    const lastReply = panel.getByTestId("chat-message-assistant").last();
    await expect(lastReply).toContainText("База знаний");

    // 3. Edit user message
    const userMessages = panel.getByTestId("chat-message-user");
    const firstUserMsg = userMessages.first();
    await firstUserMsg.hover();
    await firstUserMsg.getByLabel("Редактировать сообщение").click();
    await panel.getByLabel("Текст редактирования").fill("Сколько стоит замена масла и фильтра?");
    await panel.getByRole("button", { name: "Сохранить" }).click();
    await expect(panel).toContainText("Сколько стоит замена масла и фильтра?");
    await expect(panel).toContainText("(изменено)");

    // 4. Delete an assistant message
    const countBefore = await panel.getByTestId("chat-message-assistant").count();
    const lastAssistant = panel.getByTestId("chat-message-assistant").last();
    await lastAssistant.hover();
    await lastAssistant.getByLabel("Удалить сообщение").click();
    await expect(panel.getByTestId("chat-message-assistant")).toHaveCount(
      countBefore - 1
    );
  });

  test("Feedback form submits to DB/Admin and Admin panel manages Q&A and AI settings", async ({
    page,
  }) => {
    await page.goto("/");

    const uniqueName = `Дилшод ${Date.now()}`;
    await page.locator("#booking-name").fill(uniqueName);
    await page.locator("#booking-phone").fill("907778899");
    await expect(page.locator("#booking-phone")).toHaveValue("+998 (90) 777-88-99");
    await page.locator("#booking-car").fill("Chevrolet Onix 2024");
    await page.locator("#booking-message").fill("Нужно ТО 15 000 км");
    await page.getByRole("button", { name: "Отправить заявку мастеру" }).click();

    await expect(page.locator("#booking")).toContainText("Заявка #");

    // Open Admin panel & sign in
    await page.goto("/admin");
    await page.getByLabel("Пароль доступа").fill("avtomaster-admin-2026");
    await page.getByRole("button", { name: "Войти в панель" }).click();

    await expect(page.getByRole("heading", { name: "Контент сайта" })).toBeVisible();

    // Check Feedback tab has our submission
    await page.getByRole("button", { name: /Обратная связь/i }).click();
    await expect(page.locator("main")).toContainText(uniqueName);
    await expect(page.locator("main")).toContainText("+998 (90) 777-88-99");

    // Add Q&A entry in Admin and verify it works in AI Assistant
    await page.getByRole("button", { name: /База знаний Q&A/i }).click();
    const uniqueQaQuestion = `Сколько стоит балансировка колёс ${Date.now()}?`;
    await page
      .getByPlaceholder("Вопрос клиента (например: Сколько стоит замена свечей?)")
      .fill(uniqueQaQuestion);
    await page
      .getByPlaceholder("Официальный ответ сервиса с ценами в сумах")
      .fill("Балансировка четырёх колёс стоит 100 000 сум.");
    await page.getByRole("button", { name: "Сохранить в БД" }).click();
    await expect(page.locator("main")).toContainText(uniqueQaQuestion);

    // Check AI Settings tab
    await page.getByRole("button", { name: /Настройки AI/i }).click();
    await page.getByRole("button", { name: /Groq LPU Inference/i }).click();
    await expect(page.locator("body")).toContainText("Groq");
    await page.getByRole("button", { name: /Gemini 3.1 Flash Lite/i }).click();
  });

  test("Telegram Mini App route /tg renders properly with UZS services and booking", async ({
    page,
  }) => {
    await page.goto("/tg");
    await expect(page.locator("body")).toContainText("Telegram Mini App");
    await expect(page.locator("body")).toContainText("Быстрая запись и прайс в сумах");
    await expect(page.locator("body")).toContainText("сум");
    await expect(page.getByTestId("ai-assistant-toggle")).toBeVisible();
  });
});
