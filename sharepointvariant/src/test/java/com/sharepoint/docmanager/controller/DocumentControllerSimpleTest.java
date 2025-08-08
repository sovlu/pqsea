package com.sharepoint.docmanager.controller;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;

import com.sharepoint.docmanager.service.SharePointService;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

/**
 * Simple test to verify testing framework
 */
@WebMvcTest(DocumentController.class)
class DocumentControllerSimpleTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private SharePointService sharePointService;

    @Test
    @WithMockUser
    void testHealthEndpoint() throws Exception {
        mockMvc.perform(get("/api/documents/health"))
                .andExpect(status().isOk())
                .andExpect(content().string("Document service is healthy"));
    }
}
