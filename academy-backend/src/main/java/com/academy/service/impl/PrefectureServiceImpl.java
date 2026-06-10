package com.academy.service.impl;

import com.academy.dto.response.PrefectureResponse;
import com.academy.entity.Prefecture;
import com.academy.exception.ResourceNotFoundException;
import com.academy.repository.PrefectureRepository;
import com.academy.service.PrefectureService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class PrefectureServiceImpl implements PrefectureService {

    private final PrefectureRepository prefectureRepository;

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
    public PrefectureResponse getWithDocuments(UUID id) {
        Prefecture prefecture = prefectureRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Prefecture not found"));
        return PrefectureResponse.withDocuments(prefecture);
    }
}
