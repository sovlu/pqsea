package com.sharepoint.docmanager.exception;

/**
 * Custom exception for SharePoint service operations
 */
public class SharePointServiceException extends RuntimeException {

    public SharePointServiceException(String message) {
        super(message);
    }

    public SharePointServiceException(String message, Throwable cause) {
        super(message, cause);
    }
}
