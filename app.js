
let storage = require('@system.storage')
import device from '@system.device'

//全局变量
const globalData = Object.getPrototypeOf(global) || global;
const $utils = require('./helper/utils').default
const $apis = require('./helper/apis').default

/* @desc: 注入方法至全局 global,以便页面调用 */
globalData.$utils = $utils
globalData.$apis = $apis

globalData.showAd = false // 是否开启广告逻辑
globalData.pullUpType = '' // 拉回的类型
globalData.awakeTime = 0 // 拉回的次数
globalData.CapsuleExitTimes = 0,// 点击胶囊多少次后退出
globalData.LeftSwipeExitTimes = 0,// 左滑多少次退出
globalData.TopSwipeExitTimes = 0,// 上划多少次退出
globalData.ADStartTimes = 0 // 弹框展示上限
globalData.ErrorLimit = 0 // 广告全部加载失败上限
globalData.ClickTopLimit = 0 // 单用户点击次数上限
globalData.DisplayTopLimit = 0 // 单用户广告展示上限
globalData.accessToken = '' // coze accessToken

globalData.deviceProfile = {
  oaid: '',
  androidid: '',
  installFlag: ''
}

globalData.configInfo = {
  ADBackTimes: "0",// 广告拉回次数
  AdUnit: [],// 广告位
  ClickTopLimit: "0",// 单用户点击次数上限
  DisplayTopLimit: "0",// 单用户广告展示上限
  ADStartTimes: 0, // 弹框展示上限
  DownADLimit: "0",
  ImageData: "",
  NavigationADLimit: "0", // 导航栏点击限制
  PageDisplayCount: "0", // 一个弹窗同时展示多少个广告
  ParallelLimit: "0",
  TemplateLimit: "0",
  CapsuleExitTimes: "0",// 点击胶囊多少次后退出
  LeftSwipeExitTimes: "0",// 左滑多少次退出
  TopSwipeExitTimes: "0",// 上划多少次退出
  RefreshTime: '0', // 毫秒
  ErrorLimit: '0' // 
}


//通用方法
const globalFn = {
  // 获取手机信息
  async getOaid() {
    const { data } = await device.getOAID()
    globalData.deviceProfile.oaid = data.oaid || ''
    console.log('oaid',data)
  },
  async getAndroidId() {
    const { data } = await device.getUserId()
    globalData.deviceProfile.androidid = data.userId || ''
    console.log('androidid',data)
  },

  clearAdunit(index) {
    const data = globalData.configInfo.AdUnit[index].adUintID
    // const mapData = data.map(item => {
    //   return {
    //     price: 1,
    //     adUnitId: item || '',
    //   }
    // })
    const mapData = [{price: 1,adUnitId: data || '',}]
    console.log('mapData', mapData)
    return mapData
  },
  /**
  * 返回两个参数之间的一个整数，包含参数
  */
   getRandomIntInclusive(min, max) {
    const minCeiled = Math.ceil(min);
    const maxFloored = Math.floor(max);
    return Math.floor(Math.random() * (maxFloored - minCeiled + 1) + minCeiled);
  }
}


export { globalData, globalFn }