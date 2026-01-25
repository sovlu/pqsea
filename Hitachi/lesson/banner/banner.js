//*****************************************************************************
// Copyright 2004 Hitachi Data Systems                                        *
// Developed by Clifford Hopwood, Hitachi Data Systems                        *
//*****************************************************************************
// last revision 2006.01.17
//*****************************************************************************
// Controls:                                                                  *
//  - banner                                                                  *
//*****************************************************************************

// ********************* bannerFrame ***************************

var basepathBannerImages = "banner/";	// realative path where banner images are located

var courseTitleLeft = "155px";
var courseTitleTop = "0px";
var courseTitleWidth = "600px";
var courseTitleHeight = "55px";
var courseTitleAlign = "center";
var courseTitleColor = "#151D71";
var courseTitleFontSize = "15px";
var courseTitleFontFace = "Myriad Roman, Helvetica, Arial, sans-serif";
var courseTitleFontWeight = "bold";
var courseTitleFontStyle = "";

var courseTitleBgLeft = "156px";
var courseTitleBgTop = "1px";
var courseTitleBgColor = "#ffffff";


function preLoadBannerImages() {	//banner images to preload
  loadImage("imageLogoU",basepathBannerImages + "banner_hdslogo.gif");
  loadImage("imageTop",basepathBannerImages + "banner_header.gif");
  loadImage("imageEdge",basepathBannerImages + "banner_edge.gif");
  loadImage("imageExitU",basepathBannerImages + "banner_exit_norm.gif");
  loadImage("imageExitD",basepathBannerImages + "banner_exit_dis.gif");
  loadImage("imageExitO",basepathBannerImages + "banner_exit_mo.gif");
  if (glossaryEnabled) {
	loadImage("imageGlossU",basepathBannerImages + "banner_gloss_norm.gif");
	loadImage("imageGlossD",basepathBannerImages + "banner_gloss_dis.gif");
	loadImage("imageGlossO",basepathBannerImages + "banner_gloss_mo.gif");
  }
  if (helpEnabled) {
	loadImage("imageHelpU",basepathBannerImages + "banner_help_norm.gif");
	loadImage("imageHelpD",basepathBannerImages + "banner_help_dis.gif");
	loadImage("imageHelpO",basepathBannerImages + "banner_help_mo.gif");
  }
  if (menuControlEnabled) {
	loadImage("imageMenuU",basepathBannerImages + "banner_folder_ac.gif");
	loadImage("imageMenuD",basepathBannerImages + "banner_folder_mc.gif");
  }
  loadImage("imageNextU",basepathBannerImages + "banner_next_norm.gif");
  loadImage("imageNextD",basepathBannerImages + "banner_next_dis.gif");
  loadImage("imageNextO",basepathBannerImages + "banner_next_mo.gif");
  loadImage("imagePrevU",basepathBannerImages + "banner_prev_norm.gif");
  loadImage("imagePrevD",basepathBannerImages + "banner_prev_dis.gif");
  loadImage("imagePrevO",basepathBannerImages + "banner_prev_mo.gif");
}

function makeBanner() {
  outStr = "<html><head><link rel='stylesheet' href='style/" + styleMenu + "' type='text/css'>";
  outStr += "<style type='text/css'><!--";
  outStr += ".courseTitleClass {margin-top: 0; margin-right: 0; margin-bottom: 0; margin-left: 0; font-family: " + courseTitleFontFace + "; font-size: " + courseTitleFontSize + "; color: " + courseTitleColor + "; font-weight: " + courseTitleFontWeight + "; font-style: " + courseTitleFontStyle + "; text-align:" + courseTitleAlign + "}";
  outStr += ".courseTitleBgClass {margin-top: 0; margin-right: 0; margin-bottom: 0; margin-left: 0; font-family: " + courseTitleFontFace + "; font-size: " + courseTitleFontSize + "; color: " + courseTitleBgColor + "; font-weight: " + courseTitleFontWeight + "; font-style: " + courseTitleFontStyle + "; text-align:" + courseTitleAlign + "}";
  outStr += "--></style>";
  outStr += "</head><body>";
  outStr += "</body></html>";
  documentWrite("bannerFrame.document", outStr);
  addEl("div","buttonLogoEl","style","position:absolute; left:0px; top:0px; width:146px; height:64px; z-index:1; visibility:visible;","bannerFrame");
  addEl("div","courseTitleEl","style","position:absolute; left:" + courseTitleLeft + "; top:" + courseTitleTop + "; width:" + courseTitleWidth + "; height:" + courseTitleHeight + "; z-index:5","bannerFrame");
  addEl("div","courseTitleBgEl","style","position:absolute; left:" + courseTitleBgLeft + "; top:" + courseTitleBgTop + "; width:" + courseTitleWidth + "; height:" + courseTitleHeight + "; z-index:4","bannerFrame");
  addEl("div","bannerEl","style","position:absolute; left:146px; top:0px; width:654px; height:64px; z-index:1","bannerFrame");
  addEl("div","edgeEl","style","position:absolute; left:0px; top:64px; width:0; height:19; z-index:1","bannerFrame");
  addEl("div","bar1El","style","position:absolute; left:309px; top:44px; width:1px; height:13px; z-index:9","bannerFrame");
  addEl("div","bar2El","style","position:absolute; left:737px; top:26px; width:1px; height:15px; z-index:9","bannerFrame");
  setObjBG("bar1El","#ffffff","bannerFrame");
  setObjBG("bar2El","#e55300","bannerFrame");
  if (helpEnabled) {
	addEl("div","buttonHelpEl","style","position:absolute; left:130px; top:60px; width:15px; height:15px; z-index:10","bannerFrame");
  }
  if (glossaryEnabled) {
	addEl("div","buttonGlossEl","style","position:absolute; left:314px; top:44px; width:41px; height:12px; z-index:9","bannerFrame");
  }
  if (menuControlEnabled) {
	addEl("div","buttonMenuACEl","style","position:absolute; left:50px; top:68px; width:40px; height:12px; z-index:9","bannerFrame");
  }
  addEl("div","buttonPrevEl","style","position:absolute; left:665px; top:26px; width:68px; height:14px; z-index:9","bannerFrame");
  addEl("div","buttonNextEl","style","position:absolute; left:740px; top:26px; width:53px; height:14px; z-index:9","bannerFrame");
  addEl("div","buttonExitEl","style","position:absolute; left:782px; top:2px; width:18px; height:12px; z-index:14","bannerFrame");
  addEl("div","displayTitle","style","position:absolute; left:183px; top:68px; width:379px; height:17px; z-index:9","bannerFrame");
  addEl("div","displayPage","style","position:absolute; left:701px; top:68px; width:137px; height:17px; z-index:9","bannerFrame");
  text = "<img src='" + imageTop.src + "' width='654' height='64'>";
  writeLayer("bannerEl",text,"bannerFrame");
  text = "<p class=courseTitleClass>" + courseTitle + "</p>";
//  text = courseTitle;
  writeLayer("courseTitleEl",text,"bannerFrame");
  text = "<p class=courseTitleBgClass>" + courseTitle + "</p>";
  writeLayer("courseTitleBgEl",text,"bannerFrame");
  text = "<img src='" + imageEdge.src + "' width='170' height='21'>";
  writeLayer("edgeEl",text,"bannerFrame");
  buttonLogo = new button('buttonLogoEl','imgLogo','imageLogoU','imageLogoU','imageLogoO','bannerFrame');
  loadButton("buttonLogo","bannerFrame");
  setMouseEvent("buttonLogo","doLogo","btnOutMouse","btnOverMouse","bannerFrame");
  buttonExit = new button('buttonExitEl','imgExit','imageExitD','imageExitU','imageExitO','bannerFrame');
  loadButton("buttonExit","bannerFrame");
  setMouseEvent("buttonExit","doExit","btnOut","btnOver","bannerFrame");
  if (helpEnabled) {
	buttonHelp = new button('buttonHelpEl','imgHelp','imageHelpD','imageHelpU','imageHelpO','bannerFrame');
	loadButton("buttonHelp","bannerFrame");
	setMouseEvent("buttonHelp","doHelp","btnOut","btnOver","bannerFrame");
  }
  if (glossaryEnabled) {
	buttonGloss = new button('buttonGlossEl','imgGloss','imageGlossD','imageGlossU','imageGlossO','bannerFrame');
	loadButton("buttonGloss","bannerFrame");
	setMouseEvent("buttonGloss","doGloss","btnOut","btnOver","bannerFrame");
  }
  if (menuControlEnabled) {
		buttonMenuAC = new button('buttonMenuACEl','imgMenu','imageMenuD','imageMenuU','','bannerFrame');
		loadButton("buttonMenuAC","bannerFrame");
		setMouseEvent("buttonMenuAC","doMenuAC","none","none","bannerFrame");
  }
  buttonPrev = new button('buttonPrevEl','imgPrev','imagePrevD','imagePrevU','imagePrevO','bannerFrame');
  loadButton("buttonPrev","bannerFrame");
  setMouseEvent("buttonPrev","doPrev","btnOut","btnOver","bannerFrame");
  buttonNext = new button('buttonNextEl','imgNext','imageNextD','imageNextU','imageNextO','bannerFrame');
  loadButton("buttonNext","bannerFrame");
  setMouseEvent("buttonNext","doNext","btnOut","btnOver","bannerFrame");
  return true;
}

