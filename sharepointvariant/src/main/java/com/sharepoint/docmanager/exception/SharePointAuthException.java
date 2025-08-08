package com.sharepoint.docmanager.exception;

/**
 * Custom exception for SharePoint authentication errors
 */
public class SharePointAuthException extends RuntimeException {

    public SharePointAuthException(String message) {
        super(message);
    }

    public SharePointAuthException(String message, Throwable cause) {
        super(message, cause);
    }
}
