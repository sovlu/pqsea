// last revised 2005.12.20

/* To disable right click if not developement mode */
if (!parent.devMode) {
 parent.noRClicks(this);
}

/* To send doNext to shell */
function pageNext() {
	setTimeout("parent.doNext()",500);
}

/* To submit survey via email */
function submitForm() {
  if (confirm("\nYour submission is about to be sent.\n\nClick OK to submit.\n\nClick CANCEL to cancel."))  {
	var title = (parent.courseTitle) ? parent.courseTitle : "no title";
	var revision = (parent.courseRev) ? parent.courseRev : "na";
	var language = (parent.courseLang) ? parent.courseLang : " - ";
	this.document.survey_form.action="mailto:cbtresults@hds.com?subject=" + title + " rev. " + revision + " " + language;
	return true;
  }
  else {
	return false;
  }      
}

/* To get the total number of questions */ 
function getQuestions(){
  return parent.questCount;
}

/* To compute the percentage of correct answers */
function computePercentage(assmtScore) {
  return parent.computeScore()
}
