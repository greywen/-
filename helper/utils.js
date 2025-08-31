/**
 * 您可以将常用的方法、或系统 API，统一封装，暴露全局，以便各页面、组件调用，而无需 require / import.
 */
 const prompt = require('@system.prompt')
 const crypto = require('crypto-js');
 import audio from '@system.audio';
 import router from '@system.router'
 import ad from "@service.ad";
 import device from '@system.device'
 import pkg from '@system.package'
 import fetch from "@system.fetch"
 
 var inOnPlay = false
 
 /**
  * 拼接 url 和参数
  */
 function queryString(url, query) {
   let str = []
   for (let key in query) {
     str.push(key + '=' + query[key])
   }
   let paramStr = str.join('&')
   return paramStr ? `${url}?${paramStr}` : url
 }

 /**
  * 返回两个参数之间的一个整数，包含参数
  */
  function getRandomIntInclusive(min, max) {
    const minCeiled = Math.ceil(min);
    const maxFloored = Math.floor(max);
    return Math.floor(Math.random() * (maxFloored - minCeiled + 1) + minCeiled);
  }

function genUUID() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    var r = (Math.random() * 16) | 0,
        v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}
 
 function showToast(message = '', duration = 0) {
   if (!message) return
   prompt.showToast({
     message: message,
     duration
   })
 }

 // 验证手机上安装的应用
async function pagHasInstalled() {
  return new Promise( async(resolve, reject) => {
   // 飞书+企微+调试器+快应用预览版 都没有安装 & 微信有安装
   const pagsList = [
    // {name: 'com.tencent.mm', need: true}, // 微信
    //  {name: 'com.adjust.insights', need: false}, //adjust
    //  {name: 'com.mi.oa', need: false},
     {name: 'com.ss.android.lark', need: false}, // 飞书
     {name: 'com.tencent.wework', need: false}, // 企微
     {name: 'org.hapjs.debugger', need: false}, // 调试器
     {name: 'org.hapjs.mockup', need: false}, // 快应用预览版
     {name: 'com.alibaba.android.rimet', need: false}, // 钉钉
    //  {name: 'com.fvcorp.android.aijiasuclient', need: false}, // 爱加速
    //  {name: 'com.zouqi.qingfeng', need: false}, // 青峰加速器
    //  {name: 'com.hongtuwuyou.wyip', need: false}, // 无忧ip
    //  {name: 'com.mapp', need: false}, // 华为云
    //  {name: 'com.alibaba.aliyun', need: false}, // 阿里云
    //  {name: 'com.ss.android.lark.kami', need: false}, // 小米办公
   ]
   try {
     const promiseRes = await Promise.all(pagsList.map((item) => pkg.hasInstalled({package: item.name})))
     console.log(promiseRes)
     const mapList = promiseRes.map(item => item.data.result)
     console.log(mapList)

     let flag = '1' // 通过安装检测
     let reason  = ''

     if (process.env.NODE_ENV === 'development') {
      resolve({result: flag, reason : '测试环境不检测安装包' })
     }

     try {
       pagsList.forEach((item, index) => {
         if (item.need !== mapList[index]) {
           flag = '2'
           reason  = `包名：${item.name}；安装状态：${mapList[index]}`
           throw('循环终止')
         }
       })
     } catch (error) {
       console.error(error)
     }

     resolve({result: flag, reason : reason })
   } catch (err) {
     console.log(err)
     resolve({result: '0', reason : 'hasInstalled方法报错'})
   }
 })
}

// 拉起自身
// function pullUpSelf() {
//   const channelHome = new BroadcastChannel("channelHome")
//   channelHome.postMessage('pullUp')
//   channelHome.close()
//  }

 // 获取banner的top位置
 function getBannerTop(adHeight, deviceInfo) {
   //获取页面内可见窗口的高度和宽度，此值不包括标题栏和状态栏高度
   const windowWidth = deviceInfo.windowWidth;
   const windowHeight = deviceInfo.windowHeight;
   //logicWidth对应manifest.json文件设置的designWidth值，默认是750
   const logicWidth = deviceInfo.windowLogicWidth;
   //广告自身大小单位是dp，需要转换成px单位
   const realAdHeighPX = adHeight * deviceInfo.screenDensity;
   //标题栏高度android一般大小是42dp左右，此处也需要转换成px单位
   const titleBarHeight = 42 * deviceInfo.screenDensity;
   //此处计算很关键，需要将状态栏高度、标题栏高度加上
   // let realToppx = windowHeight - realAdHeighPX + deviceInfo.statusBarHeight + titleBarHeight;
   // 无标题栏
   const realToppx = windowHeight - realAdHeighPX + deviceInfo.statusBarHeight - 50;
   //转换成页面基准值下的逻辑单位
   const logicWebTop = (realToppx * logicWidth) / windowWidth;
   return logicWebTop
 }
 // 创建banner广告
 function createBannerAd(adConfig, deviceInfo) {
   const provider = ad.getProvider()
   console.log(provider)
   // if (this.provider !== "huawei") {
   //   console.info("the device does not support ad.");
   //   return;
   // }
   // 创建前先清除老的
   // if (this.bannerAd) {
   //   this.bannerAd.destroy()
   // }
   // 注意：华为banner广告大小不支持修改，如果自行修改，大概率返回1004错误码。请严格按照style参数说明填入对应的宽和高。
   // 注意：广告的尺寸比例，无需通过接口进行配置，但各厂商的尺寸不同，开发的时候需要进行区分
   // 360 57普通Banner广告，适用于1080*170px的广告素材。360 144 大型Banner广告，适用于1080*432px的广告素材。-1 -2根据屏幕宽高度自动匹配。
   if (provider === "huawei") {
     adConfig.style.top = adConfig.isBottom ? getBannerTop(adConfig.style.height, deviceInfo) : 0
   } else {
     if (!adConfig.isBottom && !adConfig.style.top) {
       adConfig.style.top = 0
     }
   }
   const bannerAd = ad.createBannerAd({
     adUnitId: adConfig.adUnitId,
     style: adConfig.style,
     adIntervals: adConfig.adIntervals,
   })
   // this.bannerAds[adConfig.adUnitId] = bannerAd
   bannerAd.onLoad(e => {
     console.info("load bannerAd  onload success");
     console.info("load bannerAd  onload success e=" + JSON.stringify(e));
     // Banner广告 bannerAd。通过bannerAd.style可以获取广告的真实宽高
     console.info("show bannerAd  style:" + JSON.stringify(bannerAd.style));
   });
   bannerAd.onError(e => {
     console.log("load bannerAd  onError " + JSON.stringify(e));
   });
   bannerAd.onClose(e => {
     console.info("load bannerAd  onClose");
   });
   console.info("create bannerAd  success:");
   bannerAd.show();
   return bannerAd
 }
 // 创建 图片插屏广告
 function createInsertImgAd(adUnitId) {
   const interstitialAd = ad.createInterstitialAd({
     adUnitId, // 网页图片
   });
   console.info("requestImageAdAndShow interstitialAd= " + this.interstitialAd);
   // 加载广告数据 成功回调
   interstitialAd.onLoad(function (data) {
     console.log('adUnitId', adUnitId)
     console.log(
       "requestImageAdAndShow onLoad data= " + JSON.stringify(data)
     );
     interstitialAd.show();
   });
   // 加载广告数据 失败回调
   interstitialAd.onError(err => {
     console.log(" requestImageAdAndShow on error = " + JSON.stringify(err));
   });
   // 监听插屏广告的关闭，如果关闭了，则调用interstitialAd.destroy销毁插屏广告
   interstitialAd.onClose(() => {
     console.log("requestImageAdAndShow interstitialAd closed");
     interstitialAd.destroy(() => {
       console.log("destroy");
     });
   });
   // 监听插屏广告的点击
   // interstitialAd.onClick(() => {
   //   console.log("requestImageAdAndShow interstitialAd clicked");
   // });
   return interstitialAd;
 }

 // 创建 图片插屏广告promise
 function createInsertAdPromise(adItem) {
  const adUnitId = adItem.adUnitId
  return new Promise(async (resolve, reject) => {
    const interstitialAd = ad.createInterstitialAd({
      adUnitId, // 网页图片
    });
    
    try {
      await new Promise((resolve, reject) => {
        interstitialAd.onLoad(() => {
          // console.error('插屏onLoad成功')
          resolve();
        });
        interstitialAd.onError(() => {
          // console.error('插屏onLoad失败')
          reject();
        });
      });
      console.warn('插屏onLoad成功')
      resolve({...adItem, adObj: interstitialAd})
    } catch (error) {
      console.warn('插屏onLoad失败', error);
      reject()
    }

  })
 }
// 插屏广告 同时请求
async function createInsertAdMultiple(adData) {
  return new Promise(async (resolve, reject) => {
    const promiseMap = adData.map(item => createInsertAdPromise(item))
    const results = await Promise.allSettled(promiseMap)
    const successfulAds = results.filter(result => result.status === 'fulfilled').map(result => result.value);
    if (successfulAds.length > 0) {
      // 找到最高价格的广告
      const highestPriceAd = successfulAds.reduce((prev, current) => {
        return (prev.price > current.price) ? prev : current;
      });
      console.warn('请求最高价格的插屏广告:', highestPriceAd.adUnitId, '价格:', highestPriceAd.price);
      // 展示价格最高的广告
      // highestPriceAd.adObj.show();
      resolve(highestPriceAd)
    }else {
      console.log('没有成功预加载的插屏广告');
      reject()
    }
  })
}
// 插屏广告 按价格高低请求
async function createInsertAdMultipleByPrice(adList) {
  console.log(adList)
  // 按价格高低顺序请求广告
  return new Promise((resolve, reject) => {
    function requestAds(index) {
      if (index >= adList.length) {
          console.log('所有插屏广告预加载失败');
          reject()
          return;
      }

      createInsertAdPromise(adList[index])
        .then(adItem => {
            console.warn('显示插屏最高价格的广告:', adItem.adUnitId, '价格:', adItem.price);
            resolve(adItem.adObj)
        })
        .catch(() => {
            // 当前广告预加载失败，请求下一个广告
            requestAds(index + 1);
        });
    }
    requestAds(0); // 从第一个广告开始请求
  })
}
 // 创建 视频插屏广告 全屏
 function createInsertVideoAd(adUnitId) {
   const interstitialAd = ad.createInterstitialAd({
     adUnitId, // 网页视频 t3u4pks711应用下载视频
   });
   // this.interstitialAd = interstitialAd
   console.info("requestImageAdAndShow interstitialAd= " + this.interstitialAd);
   interstitialAd.load().then(
     data => {
       console.info(
         "requestVideoAdAndShow load success data=" + JSON.stringify(data)
       );
     },
     data => {
       console.info(
         "requestVideoAdAndShow load fail data=" + JSON.stringify(data)
       );
     }
   );
   interstitialAd.onLoad(function (data) {
     console.log(
       "requestImageAdAndShow onLoad data= " + JSON.stringify(data)
     );
     interstitialAd.show();
   });
   interstitialAd.onError(err => {
     console.log(" requestImageAdAndShow on error = " + JSON.stringify(err));
   });
   interstitialAd.onClose(() => {
     console.log("requestImageAdAndShow interstitialAd closed");
     this.interstitialAd.destroy(() => {
       console.log("destroy");
     });
   });
   // this.interstitialAd.onClick(() => {
   //   console.log("requestImageAdAndShow interstitialAd clicked");
   // });
   return interstitialAd
 }
 // 创建 激励视频广告 全屏
 function loadRewardAd(adUnitId) {
   // if (this.provider !== "huawei") {
   //     console.info("the device does not support ad.");
   //     return;
   //   }
   // 创建前先清除老的
   // if (this.rewardedVideoAd) {
   //   this.rewardedVideoAd.destroy()
   // }
   const rewardedVideoAd = ad.createRewardedVideoAd({
     adUnitId
   });
   console.log(this.rewardedVideoAd)
   // 拉取广告数据 成功
   rewardedVideoAd.onLoad(() => {
     // this.rewarded.errStr = "";
     rewardedVideoAd.show();
   });
   // 拉取广告数据 失败
   rewardedVideoAd.onError(e => {
     console.log("load rewarded video ad error:" + JSON.stringify(e));
     // this.rewarded.errStr = JSON.stringify(e);
   });
   // 监听激励视频广告的关闭
   rewardedVideoAd.onClose(res => {
     console.log("rewarded ad onClose is watch end: " + res.isEnded);
     // true 表示用户是在视频播放完以后关闭的 false 表示用户在视频播放过程中关闭的
     if (res.isEnded) {
       // 视频播放
       prompt.showToast({
         message: "在视频播放完以后关闭的 , 得5分",
         duration: 2000,
         gravity: "center"
       });
     }
     // prompt.showToast({
     //     message: "在视频播放过程中关闭的 , 不得分",
     //     duration: 2000,
     //     gravity: "center"
     //   });
     // rewardedVideoAd.offError(() => { console.log('offError'); })
     // rewardedVideoAd.offLoad(() => { console.log('offLoad'); })
     // rewardedVideoAd.destroy();
     //下一次广告预加载 获取下一次广告的数据
     // rewardedVideoAd.load();
   });
   // 拉取广告数据，成功拉取广告数据后再显示广告的播放入口
   rewardedVideoAd.load();
   return rewardedVideoAd
 }

// 原生模版广告或2.0同时竞价请求，获取最高价格的显示
async function nativeAdPreMultiple(adList, adType = 'native') {
  return new Promise(async (resolve, reject) => {
    const promiseMap = adList.map(item => adCustomPreloaded(item, adType))
    const results = await Promise.allSettled(promiseMap);
    const successfulAds = results.filter(result => result.status === 'fulfilled').map(result => result.value);
    
    if (successfulAds.length > 0) {
      // 找到最高价格的广告
      const highestPriceAd = successfulAds.reduce((prev, current) => {
        return (prev.price > current.price) ? prev : current;
      });
      console.warn('请求最高价格的原生2.0广告:', highestPriceAd.adUnitId, '价格:', highestPriceAd.price);
      adType === 'native' ? resolve(highestPriceAd) : resolve(highestPriceAd.adUnitId)
    }else {
      console.log('没有成功预加载的广告');
      adType === 'native' ? reject() : resolve('')
    }
  })
}

async function generateHMAC(message, secretKey) {
  if (!message || !secretKey) {
      throw new Error('Message and secret key are required');
  }
  const hash = crypto.HmacSHA256(message, secretKey).toString(crypto.enc.Hex);
  return hash
}
 
 export default {
  pagHasInstalled,
  showToast,
  queryString,
  getRandomIntInclusive,
  genUUID,
  createBannerAd,
  createInsertImgAd,
  createInsertVideoAd,
  createInsertAdMultipleByPrice,
  loadRewardAd,
  createInsertAdMultiple,
  generateHMAC,
  nativeAdPreMultiple
}
 