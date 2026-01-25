//*****************************************************************************
// Copyright 2003,2004 Hitachi Data Systems                                   *
// Developed by Clifford Hopwood, Hitachi Data Systems                        *
//*****************************************************************************
// last revision 2004.10.13
//*****************************************************************************
// Controls:                                                                  *
//  - course specific variables                                               *
//*****************************************************************************

// NOTES TO DEVELOPERS:
//  Keep the following within the menuObjDef function
//    -Enter course layout for each item as follows:
//	section_type = "preface", "folder", "content", "assessment", "survey" ;
//	section_title =   "~name of folder or page~";
//	section_basepath = "~subfolder~", "external url"  or "" if none (such as for folder);
//	section_sequence = "~pages for this item~" or "" if none  (such as for folder and external);
//	menuObj[menuObj.length] = new menuItem(section_type,section_title,section_basepath,section_sequence) ;
//  Below the function (past the "}") are course variables

function menuObjDef() {

section_type = "preface";
section_basepath = "001";
section_title = "Foreword";
section_sequence="001_01.htm;001_02.htm;001_03.htm;";
menuObj[menuObj.length] = new menuItem(section_type,section_title,section_basepath,section_sequence) ;

section_type = "folder";
section_basepath = "110";
section_title = "Overview";
section_sequence="";
menuObj[menuObj.length] = new menuItem(section_type,section_title,section_basepath,section_sequence) ;

section_type = "content";
section_basepath= "110";
section_title = "Overview";
section_sequence="111_01.htm;";
menuObj[menuObj.length] = new menuItem(section_type,section_title,section_basepath,section_sequence) ;

section_type = "content";
section_basepath= "110";
section_title = "Introduction";
section_sequence="112_01.htm;112_02.htm;112_03.htm;112_04.htm;112_05.htm;112_06.htm;112_07.htm;112_08.htm;";
menuObj[menuObj.length] = new menuItem(section_type,section_title,section_basepath,section_sequence) ;

section_type = "content";
section_basepath= "110";
section_title = "Features and Benefits";
section_sequence="113_01.htm;113_02.htm;113_03.htm;113_04.htm;";
menuObj[menuObj.length] = new menuItem(section_type,section_title,section_basepath,section_sequence) ;

section_type = "content";
section_basepath= "110";
section_title = "Application Optimized Storage Strategy";
section_sequence="114_01.htm;114_02.htm;114_04.htm;114_05.htm;114_06.htm;114_07.htm;";
menuObj[menuObj.length] = new menuItem(section_type,section_title,section_basepath,section_sequence) ;

section_type = "content";
section_basepath= "110";
section_title = "Summary";
section_sequence="115_01.htm;";
menuObj[menuObj.length] = new menuItem(section_type,section_title,section_basepath,section_sequence) ;

section_type = "folder";
section_basepath = "120";
section_title = "Architecture";
section_sequence="";
menuObj[menuObj.length] = new menuItem(section_type,section_title,section_basepath,section_sequence) ;

section_type = "content";
section_basepath= "120";
section_title = "Overview";
section_sequence="121_01.htm;";
menuObj[menuObj.length] = new menuItem(section_type,section_title,section_basepath,section_sequence) ;

section_type = "content";
section_basepath= "120";
section_title = "Components";
section_sequence="122_01.htm;122_02.htm;122_03.htm;";
menuObj[menuObj.length] = new menuItem(section_type,section_title,section_basepath,section_sequence) ;

section_type = "content";
section_basepath= "120";
section_title = "Objects";
section_sequence="123_01.htm;123_02.htm;123_03.htm;123_04.htm;123_05.htm;123_06.htm;";
menuObj[menuObj.length] = new menuItem(section_type,section_title,section_basepath,section_sequence) ;

section_type = "content";
section_basepath= "120";
section_title = "Configuration";
section_sequence="124_01.htm;124_02.htm;124_02_A.htm;124_03.htm;124_04.htm;124_05.htm;124_06.htm;124_07.htm;124_08.htm;";
menuObj[menuObj.length] = new menuItem(section_type,section_title,section_basepath,section_sequence) ;

section_type = "content";
section_basepath= "120";
section_title = "Integration";
section_sequence="125_01.htm;125_02.htm;125_03.htm;125_04.htm;";
menuObj[menuObj.length] = new menuItem(section_type,section_title,section_basepath,section_sequence) ;


section_type = "content";
section_basepath= "120";
section_title = "Summary";
section_sequence="126_01.htm;";
menuObj[menuObj.length] = new menuItem(section_type,section_title,section_basepath,section_sequence) ;

section_type = "folder";
section_basepath = "130";
section_title = "Functionality";
section_sequence="";
menuObj[menuObj.length] = new menuItem(section_type,section_title,section_basepath,section_sequence) ;

section_type = "content";
section_basepath= "130";
section_title = "Overview";
section_sequence="131_01.htm;";
menuObj[menuObj.length] = new menuItem(section_type,section_title,section_basepath,section_sequence) ;

section_type = "content";
section_basepath= "130";
section_title = "Volume Classification";
section_sequence="134_01.htm;132_03.htm;134_02.htm;134_03.htm;";
menuObj[menuObj.length] = new menuItem(section_type,section_title,section_basepath,section_sequence) ;

section_type = "content";
section_basepath= "130";
section_title = "Storage Tiers";
section_sequence="133_01.htm;133_02.htm;";
menuObj[menuObj.length] = new menuItem(section_type,section_title,section_basepath,section_sequence) ;

section_type = "content";
section_basepath= "130";
section_title = "Data Migration";
section_sequence="132_01.htm;132_02.htm;134_04.htm;134_05.htm;134_06.htm;134_07.htm;134_08.htm;134_09.htm;134_10.htm;134_11.htm;134_12.htm;134_13.htm;134_14.htm;";
menuObj[menuObj.length] = new menuItem(section_type,section_title,section_basepath,section_sequence) ;

section_type = "content";
section_basepath= "130";
section_title = "Shredding";
section_sequence="135_01.htm;135_02.htm;135_03.htm;";
menuObj[menuObj.length] = new menuItem(section_type,section_title,section_basepath,section_sequence) ;

section_type = "content";
section_basepath= "130";
section_title = "Locking";
section_sequence="136_01.htm;136_02.htm;136_03.htm;136_04.htm;";
menuObj[menuObj.length] = new menuItem(section_type,section_title,section_basepath,section_sequence) ;

section_type = "content";
section_basepath= "130";
section_title = "Workflow";
section_sequence="137_02.htm;137_03.htm;137_04.htm;137_05.htm;137_07.htm;";
menuObj[menuObj.length] = new menuItem(section_type,section_title,section_basepath,section_sequence) ;

section_type = "content";
section_basepath= "130";
section_title = "Functions";
section_sequence="138_01.htm;138_02.htm;138_03.htm;138_04.htm;138_05.htm;138_06.htm;";
menuObj[menuObj.length] = new menuItem(section_type,section_title,section_basepath,section_sequence) ;

section_type = "content";
section_basepath= "130";
section_title = "Summary";
section_sequence="139_01.htm;";
menuObj[menuObj.length] = new menuItem(section_type,section_title,section_basepath,section_sequence) ;

section_type = "folder";
section_basepath = "140";
section_title = "Operation";
section_sequence="";
menuObj[menuObj.length] = new menuItem(section_type,section_title,section_basepath,section_sequence) ;

section_type = "content";
section_basepath= "140";
section_title = "Overview";
section_sequence="141_01.htm;";
menuObj[menuObj.length] = new menuItem(section_type,section_title,section_basepath,section_sequence) ;

section_type = "content";
section_basepath= "140";
section_title = "System Requirements";
section_sequence="142_01.htm;142_02.htm;142_03.htm;142_04.htm;142_05.htm;";
menuObj[menuObj.length] = new menuItem(section_type,section_title,section_basepath,section_sequence) ;

section_type = "content";
section_basepath= "140";
section_title = "Using the GUI";
section_sequence="143_01.htm;143_02.htm;143_03.htm;143_04.htm;143_05.htm;143_06.htm;143_07.htm;143_08.htm;143_09.htm;143_10.htm;143_11.htm;";
menuObj[menuObj.length] = new menuItem(section_type,section_title,section_basepath,section_sequence) ;

section_type = "content";
section_basepath= "140";
section_title = "Using the CLI";
section_sequence="144_01.htm;144_02.htm;144_03.htm;144_04.htm;144_05.htm;144_06.htm;144_07.htm;144_08.htm;144_09.htm;144_10.htm;144_11.htm;144_12.htm;144_13.htm;144_14.htm;144_15.htm;";
menuObj[menuObj.length] = new menuItem(section_type,section_title,section_basepath,section_sequence) ;

section_type = "content";
section_basepath= "140";
section_title = "Troubleshooting";
section_sequence="145_01.htm;145_02.htm;145_03.htm;";
menuObj[menuObj.length] = new menuItem(section_type,section_title,section_basepath,section_sequence) ;

section_type = "content";
section_basepath= "140";
section_title = "Summary";
section_sequence="146_01.htm;";
menuObj[menuObj.length] = new menuItem(section_type,section_title,section_basepath,section_sequence) ;

section_type = "folder";
section_basepath = "150";
section_title = "Practical Usage Scenarios";
section_sequence="";
menuObj[menuObj.length] = new menuItem(section_type,section_title,section_basepath,section_sequence) ;

section_type = "content";
section_basepath = "150";
section_title = "Overview";
section_sequence="151_01.htm;";
menuObj[menuObj.length] = new menuItem(section_type,section_title,section_basepath,section_sequence) ;

section_type = "content";
section_basepath = "150";
section_title = "Practical Scenarios";
section_sequence="152_01.htm;152_02.htm;152_03.htm;152_04.htm;152_05.htm;152_06.htm;152_07.htm;152_08.htm;152_09.htm;152_10.htm;152_11.htm;152_12.htm;152_13.htm;";
menuObj[menuObj.length] = new menuItem(section_type,section_title,section_basepath,section_sequence) ;

section_type = "content";
section_basepath = "150";
section_title = "Summary";
section_sequence="153_01.htm;";
menuObj[menuObj.length] = new menuItem(section_type,section_title,section_basepath,section_sequence) ;


section_type = "assessment";
section_basepath = "004";
section_title = "Post-Assessment";
section_sequence="004_start.htm;004_01.htm;004_02.htm;004_03.htm;004_04.htm;004_05.htm;004_06.htm;004_07.htm;004_08.htm;004_09.htm;004_10.htm;004_11.htm;004_12.htm;004_13.htm;004_14.htm;004_15.htm;004_end.htm;";
menuObj[menuObj.length] = new menuItem(section_type,section_title,section_basepath,section_sequence) ;

section_type = "preface";
section_basepath = "006";
section_title = "Course Completion";
section_sequence="006_01.htm";
menuObj[menuObj.length] = new menuItem(section_type,section_title,section_basepath,section_sequence) ;

section_type = "survey";
section_basepath = "005";
section_title ="User Survey";
section_sequence ="005_01.htm;005_02.htm;";
menuObj[menuObj.length] = new menuItem(section_type,section_title,section_basepath,section_sequence) ;

section_type = "external";
section_title =   "HDS Education";
section_basepath = "http://www.hds.com/services/global_education/";
section_sequence = "";
menuObj[menuObj.length] = new menuItem(section_type,section_title,section_basepath,section_sequence) ;

section_type = "external";
section_title =   "Contact HDS";
section_basepath = "http://www.hds.com/contact/";
section_sequence = "";
menuObj[menuObj.length] = new menuItem(section_type,section_title,section_basepath,section_sequence) ;

}

var courseTitle = "A Technical Introduction to Hitachi HiCommand<sup>&reg;</sup> Tiered Storage Manager Software 5.0";			// course title
var courseCode = "CSC0305";		// course code
var courseRev = "2.0";			// course version.revision
var courseLang = "us-en";		// course language
var minScore = "0%";			// percentage (default), question count, or "na"
var assessOnline = true;		// set to false to enable assessment in CBT mode

//var textMenuRoot = "Short HDS Title";		// text of menu root (removed 20051219)

var styleMenu = "mainstyle.css";	// style sheet for menu
var bgMenuImage = "menu_bg.jpg";	// background image for menu
var bgMenuColor = "#9999ff";		// background color for menu
var bgMenuActive = "#00a0e2";
var basepathContentPages =  "content/";	// realative path where course is located

var autoCollapse = true;		// menu folders close automatically on other page load
var menuControlEnabled = true;		// user control over autoCollapse

var surveyPage = "http://www.hds.com/academy/survey/wbt_evaluation.html";	// location to go when click on survey or blank for built-in version
var logoPage = "http://www.hds.com";	// location to go when click on logo
var helpEnabled = true;			// help button
var glossaryEnabled = false;		// glossary button

var cookieLife = 30;			// number of days to keep saved data when running as CBT