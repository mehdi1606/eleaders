package com.academy.service.impl;

import com.academy.dto.request.CreatePrefectureRequest;
import com.academy.dto.request.RequiredDocumentRequest;
import com.academy.dto.response.PrefectureResponse;
import com.academy.entity.Prefecture;
import com.academy.entity.RequiredDocument;
import com.academy.exception.BadRequestException;
import com.academy.exception.ResourceNotFoundException;
import com.academy.repository.PrefectureRepository;
import com.academy.repository.RequiredDocumentRepository;
import com.academy.service.PrefectureService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;
import java.util.stream.IntStream;

@Service
@RequiredArgsConstructor
public class PrefectureServiceImpl implements PrefectureService {

    private final PrefectureRepository prefectureRepository;
    private final RequiredDocumentRepository requiredDocumentRepository;

    @Override
    @Transactional(readOnly = true)
    public List<PrefectureResponse> listActive() {
        return prefectureRepository.findByIsActiveTrueOrderByOrderIndexAsc()
                .stream()
                .map(PrefectureResponse::summary)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<PrefectureResponse> listAll() {
        return prefectureRepository.findAll()
                .stream()
                .sorted((a, b) -> Integer.compare(
                        a.getOrderIndex() == null ? 0 : a.getOrderIndex(),
                        b.getOrderIndex() == null ? 0 : b.getOrderIndex()))
                .map(PrefectureResponse::summary)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public PrefectureResponse getWithDocuments(UUID id) {
        Prefecture prefecture = prefectureRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Prefecture not found"));
        return PrefectureResponse.withDocuments(prefecture);
    }

    @Override
    @Transactional
    public PrefectureResponse create(CreatePrefectureRequest request) {
        String code = request.getCode().trim().toUpperCase();
        if (prefectureRepository.findByCode(code).isPresent()) {
            throw new BadRequestException("Code '" + code + "' already exists");
        }
        Prefecture p = Prefecture.builder()
                .name(request.getName().trim())
                .nameAr(request.getNameAr() != null ? request.getNameAr().trim() : null)
                .code(code)
                .region(request.getRegion() != null ? request.getRegion().trim() : null)
                .orderIndex(request.getOrderIndex() != null ? request.getOrderIndex() : 0)
                .isActive(true)
                .build();
        return PrefectureResponse.summary(prefectureRepository.save(p));
    }

    @Override
    @Transactional
    public PrefectureResponse update(UUID id, CreatePrefectureRequest request) {
        Prefecture p = prefectureRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Prefecture not found"));
        String code = request.getCode().trim().toUpperCase();
        prefectureRepository.findByCode(code).ifPresent(existing -> {
            if (!existing.getId().equals(id)) {
                throw new BadRequestException("Code '" + code + "' already used by another prefecture");
            }
        });
        p.setName(request.getName().trim());
        p.setNameAr(request.getNameAr() != null ? request.getNameAr().trim() : null);
        p.setCode(code);
        p.setRegion(request.getRegion() != null ? request.getRegion().trim() : null);
        if (request.getOrderIndex() != null) p.setOrderIndex(request.getOrderIndex());
        return PrefectureResponse.summary(prefectureRepository.save(p));
    }

    @Override
    @Transactional
    public PrefectureResponse setDocuments(UUID id, List<RequiredDocumentRequest> docs) {
        Prefecture prefecture = prefectureRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Prefecture not found"));

        // Delete existing documents
        List<RequiredDocument> existing = requiredDocumentRepository
                .findByPrefectureIdAndIsActiveTrueOrderByOrderIndexAsc(id);
        requiredDocumentRepository.deleteAll(existing);

        // Save new list
        List<RequiredDocument> saved = IntStream.range(0, docs.size())
                .mapToObj(i -> {
                    RequiredDocumentRequest req = docs.get(i);
                    return RequiredDocument.builder()
                            .prefecture(prefecture)
                            .label(req.getLabel().trim())
                            .labelAr(req.getLabelAr() != null ? req.getLabelAr().trim() : null)
                            .copies(req.getCopies() != null ? req.getCopies() : 1)
                            .requiresLegalization(Boolean.TRUE.equals(req.getRequiresLegalization()))
                            .orderIndex(i)
                            .isActive(true)
                            .build();
                })
                .collect(Collectors.toList());
        requiredDocumentRepository.saveAll(saved);
        prefecture.setRequiredDocuments(saved);

        return PrefectureResponse.withDocuments(prefecture);
    }

    @Override
    @Transactional
    public PrefectureResponse toggleActive(UUID id) {
        Prefecture p = prefectureRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Prefecture not found"));
        p.setIsActive(!Boolean.TRUE.equals(p.getIsActive()));
        return PrefectureResponse.summary(prefectureRepository.save(p));
    }

    @Override
    @Transactional
    public void delete(UUID id) {
        Prefecture p = prefectureRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Prefecture not found"));
        prefectureRepository.delete(p);
    }
}
