import $ajax from '../ajax'

/**
 * @desc 在实际开发中，您可以将 baseUrl 替换为您的请求地址前缀；
 *
 * 已将 $apis 挂载在 global，您可以通过如下方式，进行调用：
 * $apis.example.getApi().then().catch().finally()
 *
 * 备注：如果您不需要发起请求，删除 apis 目录，以及 app.ux 中引用即可；
 */
const baseUrl = 'http://59.110.91.119:8200/quickapp'

export default {
  // getApi(data) {
  //   return $ajax.get(`${baseUrl}your-project-api`, data)
  // },
  // postOtherApi(data) {
  //   return $ajax.post(`${baseUrl}your-project-api`, data)
  // },
  
  // 获取广告配置
  getPlan(data) {
    return $ajax.post(`${baseUrl}/getplan`, data)
  },

  // 广告显示 点击
  reportad(data) {
    // [{"key":"adType","value":"2","description":"// 0 展现，1 点击","type":"text"},{"key":"ecpm","value":"0.33","description":"广告价值","type":"text"},{"key":"adUnitID","value":"adUnitID_test_12345","description":"0 失败，1 成功","type":"text"},{"key":"adSource","value":"小米","description":"// 厂商，小米","type":"text"},{"key":"adPosition","value":"0","description":"//  0 上部，1 中部，2 下部","type":"text"}]
    return $ajax.post(`${baseUrl}/reportad`, data)
  },
  // 切出 拉回
  reportact(data) {
    // [{"key":"act","value":"100","description":"100 左右退出, 101 上滑退出, 102 点击胶囊, 103菜单栏, 201 点击广告拉回, 202 左右退出拉回, 203 上滑退出拉回, 204 菜单栏拉回, 205 时长拉回","type":"text"}]
    return $ajax.post(`${baseUrl}/reportact`, data)
  },
}
