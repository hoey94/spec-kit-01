import { expect, test } from '@playwright/test';

test('首页首屏展示价值主张与行动入口', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('让复杂业务变得简单可信');
  await expect(page.getByRole('link', { name: '免费咨询' })).toBeVisible();
  if (test.info().project.name === 'mobile') {
    await expect(page.getByText('菜单')).toBeVisible();
  } else {
    await expect(page.getByRole('navigation', { name: '主导航' })).toBeVisible();
  }
});

test('咨询表单校验必填项并保留已填内容', async ({ page }) => {
  await page.goto('/contact');
  await page.getByRole('button', { name: '提交咨询' }).click();
  await expect(page.locator('[data-error-for="name"]')).toHaveText('请填写姓名');
  await page.locator('input[name="name"]').fill('测试用户');
  await page.getByRole('button', { name: '提交咨询' }).click();
  await expect(page.locator('input[name="name"]')).toHaveValue('测试用户');
  await expect(page.locator('[data-error-for="company"]')).toHaveText('请填写企业名称');
});
