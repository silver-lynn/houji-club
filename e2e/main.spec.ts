import{test,expect}from'@playwright/test';test('首页可零完成结束',async({page})=>{await page.goto('/');await expect(page.getByText('今晚，照顾一下')).toBeVisible();await page.getByText('结束今晚').click();await expect(page.getByText('今晚只是来这里看了一眼')).toBeVisible()});test('麦克风权限拒绝后可手动完成',async({page,context})=>{await context.clearPermissions();await page.goto('/howl');await page.getByText('打开麦克风并开始').click();await expect(page.getByText('没有麦克风也没关系。')).toBeVisible();await page.getByText('我已经叫过了').click();await expect(page.getByText('很有精神')).toBeVisible()});test('摆动页无需摄像头并可自行完成',async({page})=>{await page.goto('/swing');await expect(page.getByText('试试伸出舌头，效果更好。')).toBeVisible();await expect(page.locator('video')).toHaveCount(0);await expect(page.getByText('我已摆完 10 下')).toBeVisible();await page.getByText('我已摆完 10 下').click();await expect(page.getByText('摆完了 10 下。原始猴子活动开了。')).toBeVisible()});test('关怀与树叶主流程',async({page})=>{await page.goto('/care');await page.getByText('吃了香蕉').click();await page.getByText('记录今天').click();await page.goto('/leaves');await page.getByText('把过去的事情从猴子脑子里删除').click();await expect(page.getByText('已经放到树外面了')).toBeVisible()});

test('只保留白天主题',async({page})=>{
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('data-theme','day');
  await page.goto('/about');
  await expect(page.getByText('当前版本只保留白天手绘主题')).toBeVisible();
  await expect(page.getByLabel('本地时间')).toHaveCount(0);
});
