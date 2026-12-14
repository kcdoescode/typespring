package com.kcdoescode.typespring.catalog.web;

import com.kcdoescode.typespring.catalog.service.ModuleService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/modules")
public class ModuleController {

    private final ModuleService moduleService;

    public ModuleController(ModuleService moduleService) {
        this.moduleService = moduleService;
    }

    @GetMapping("/{moduleSlug}")
    public ModuleDetailResponse getModule(@PathVariable String moduleSlug) {
        return moduleService.getModuleDetail(moduleSlug);
    }
}
